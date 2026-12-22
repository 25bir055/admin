import { Router } from 'express';
import { z } from 'zod';
import { User } from '../models/User.js';
import { Product } from '../models/Product.js';
import { Order } from '../models/Order.js';
import { HttpError, asyncHandler, validate } from '../utils/http.js';
import { requireAuth, requireAdmin, recordAuditLog } from '../middleware/auth.js';

const router = Router();

const addressSchema = z.object({
  line: z.string().trim().min(5).max(200), city: z.string().trim().min(2).max(60),
  state: z.string().trim().min(2).max(60), pin: z.string().regex(/^[1-9]\d{5}$/, 'Enter a 6-digit pincode'),
  isDefault: z.boolean().optional(),
});
const oid = z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid id');

router.get('/me', requireAuth, (req, res) => res.json({ user: req.user }));

router.patch('/me', requireAuth, validate(z.object({
  name: z.string().trim().min(2).max(80).optional(),
  phone: z.string().regex(/^[6-9]\d{9}$/).optional(),
}).strict()), asyncHandler(async (req, res) => {
  Object.assign(req.user, req.body);
  await req.user.save();
  res.json({ user: req.user });
}));

router.post('/me/addresses', requireAuth, validate(addressSchema), asyncHandler(async (req, res) => {
  const makeDefault = req.body.isDefault || req.user.addresses.length === 0;
  if (makeDefault) req.user.addresses.forEach((a) => { a.isDefault = false; });
  req.user.addresses.push({ ...req.body, isDefault: makeDefault });
  await req.user.save();
  res.status(201).json({ addresses: req.user.addresses });
}));

router.delete('/me/addresses/:id', requireAuth, asyncHandler(async (req, res) => {
  const a = req.user.addresses.find(x => x._id === req.params.id);
  if (!a) throw new HttpError(404, 'Address not found');
  const wasDefault = a.isDefault;
  req.user.addresses.splice(req.user.addresses.indexOf(a), 1);
  if (wasDefault && req.user.addresses[0]) req.user.addresses[0].isDefault = true;
  await req.user.save();
  res.json({ addresses: req.user.addresses });
}));

router.post('/me/wishlist/:productId', requireAuth, asyncHandler(async (req, res) => {
  oid.parse(req.params.productId);
  if (!(await Product.exists({ _id: req.params.productId, active: true }))) throw new HttpError(404, 'Product not found');
  const i = req.user.wishlist.findIndex((p) => p.toString() === req.params.productId);
  if (i >= 0) req.user.wishlist.splice(i, 1); else req.user.wishlist.push(req.params.productId);
  await req.user.save();
  res.json({ wishlist: req.user.wishlist });
}));

// ==========================================
// ADMIN CUSTOMER MANAGEMENT ROUTES
// ==========================================
router.get('/', requireAdmin, asyncHandler(async (_req, res) => {
  const customers = await User.find({ role: 'customer' }).sort('-createdAt').limit(500);

  // Calculate order stats per customer
  const enriched = await Promise.all(customers.map(async c => {
    const orders = await Order.find({ user: c.id, status: { $ne: 'Cancelled' } });
    const totalSpent = orders.reduce((acc, o) => acc + (o.total || 0), 0);
    return {
      ...c,
      totalOrders: orders.length,
      totalSpent,
      lastOrderDate: orders[0]?.createdAt || null
    };
  }));

  res.json({ customers: enriched });
}));

router.get('/:id', requireAdmin, asyncHandler(async (req, res) => {
  const c = await User.findById(req.params.id);
  if (!c) throw new HttpError(404, 'Customer not found');

  const orders = await Order.find({ user: c.id }).sort('-createdAt');
  const totalSpent = orders.filter(o => o.status !== 'Cancelled').reduce((acc, o) => acc + (o.total || 0), 0);

  res.json({ customer: c, orders, totalSpent });
}));

router.patch('/:id/block', requireAdmin, validate(z.object({ status: z.enum(['active', 'blocked']), reason: z.string().optional() })), asyncHandler(async (req, res) => {
  const c = await User.findById(req.params.id);
  if (!c) throw new HttpError(404, 'Customer not found');
  c.status = req.body.status;
  if (req.body.reason) c.blockReason = req.body.reason;
  await c.save();

  await recordAuditLog(req, 'BLOCK_CUSTOMER', `Set customer ${c.email} status to ${c.status}`);
  res.json({ customer: c });
}));

router.post('/:id/notes', requireAdmin, validate(z.object({ note: z.string().min(2) })), asyncHandler(async (req, res) => {
  const c = await User.findById(req.params.id);
  if (!c) throw new HttpError(404, 'Customer not found');
  c.adminNotes = [(c.adminNotes || []), { text: req.body.note, at: new Date().toISOString(), by: req.user.name }];
  await c.save();
  res.json({ customer: c });
}));

export default router;
