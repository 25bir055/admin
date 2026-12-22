import { Router } from 'express';
import { z } from 'zod';
import { Category } from '../models/Category.js';
import { Product } from '../models/Product.js';
import { HttpError, asyncHandler, slugify, validate } from '../utils/http.js';
import { requireAdmin, recordAuditLog } from '../middleware/auth.js';

const router = Router();
const body = z.object({
  name: z.string().trim().min(2).max(60),
  image: z.string().url().optional().or(z.literal('')),
  subcategories: z.array(z.string().trim().max(60)).default([]),
  displayOrder: z.number().int().default(0),
  visible: z.boolean().default(true)
});

router.get('/', asyncHandler(async (_req, res) => {
  const categories = await Category.find().sort('displayOrder');
  const counts = {};
  for (const c of categories) {
    counts[c.id] = await Product.countDocuments({ category: c.id, active: true });
  }
  res.json({ categories: categories.map(c => ({ ...c, productCount: counts[c.id] || 0 })) });
}));

router.post('/', requireAdmin, validate(body), asyncHandler(async (req, res) => {
  const category = await Category.create({
    ...req.body,
    slug: slugify(req.body.name)
  });
  await recordAuditLog(req, 'CREATE_CATEGORY', `Created category ${category.name}`);
  res.status(201).json({ category });
}));

router.patch('/:id', requireAdmin, validate(body.partial()), asyncHandler(async (req, res) => {
  const updateData = { ...req.body };
  if (req.body.name) updateData.slug = slugify(req.body.name);
  const c = await Category.findByIdAndUpdate(req.params.id, updateData, { returnDocument: 'after' });
  if (!c) throw new HttpError(404, 'Category not found');
  await recordAuditLog(req, 'UPDATE_CATEGORY', `Updated category ${c.name}`);
  res.json({ category: c });
}));

router.delete('/:id', requireAdmin, asyncHandler(async (req, res) => {
  if (await Product.exists({ category: req.params.id })) throw new HttpError(409, 'Move or delete this category\'s products first');
  const c = await Category.findByIdAndDelete(req.params.id);
  if (!c) throw new HttpError(404, 'Category not found');
  await recordAuditLog(req, 'DELETE_CATEGORY', `Deleted category ${c.name}`);
  res.status(204).end();
}));

export default router;
