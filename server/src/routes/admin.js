import { Router } from 'express';
import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import PDFDocument from 'pdfkit';
import ExcelJS from 'exceljs';
import multer from 'multer';
import { env } from '../config/env.js';
import { Order } from '../models/Order.js';
import { User } from '../models/User.js';
import { Product } from '../models/Product.js';
import { Category } from '../models/Category.js';
import { Expense } from '../models/Expense.js';
import { Supplier } from '../models/Supplier.js';
import { InventoryLog } from '../models/InventoryLog.js';
import { ReturnRequest } from '../models/ReturnRequest.js';
import { Notification } from '../models/Notification.js';
import { WebsiteSetting } from '../models/WebsiteSetting.js';
import { ActivityLog } from '../models/ActivityLog.js';
import { HttpError, asyncHandler, slugify } from '../utils/http.js';
import { requireAdmin, recordAuditLog } from '../middleware/auth.js';
import { query } from '../config/db.js';

const upload = multer({ limits: { fileSize: 5 * 1024 * 1024 } });
const router = Router();
router.use(requireAdmin);

// ==========================================
// 1. DASHBOARD & STATS
// ==========================================
router.get('/stats', asyncHandler(async (_req, res) => {
  const today = new Date().toISOString().slice(0, 10);

  // Today's Sales
  const [todaySales] = await query(
    `select coalesce(sum((data->>'total')::numeric), 0)::float8 sales, count(*)::int orders
     from silk.orders
     where data->>'status'<>'Cancelled' and substring(data->>'createdAt', 1, 10) = $1`,
    [today]
  );

  // Overall Sales & Orders
  const [totals] = await query(
    `select coalesce(sum((data->>'total')::numeric), 0)::float8 sales, count(*)::int orders
     from silk.orders where data->>'status'<>'Cancelled'`
  );

  // Status breakdown
  const statusRows = await query(
    `select data->>'status' as status, count(*)::int count from silk.orders group by 1`
  );
  const statusCounts = {};
  statusRows.forEach(r => { statusCounts[r.status] = r.count; });

  // Expenses & Profit
  const [expenseTotal] = await query(
    `select coalesce(sum((data->>'amount')::numeric), 0)::float8 total from silk.expenses`
  );
  const totalRev = totals?.sales || 0;
  const totalExp = expenseTotal?.total || 0;
  const netProfit = totalRev - totalExp;

  // Customers & Products Stats
  const totalCustomers = await User.countDocuments({ role: 'customer' });
  const totalProducts = await Product.countDocuments({ active: true });
  const lowStockProducts = await Product.countDocuments({ active: true, stock: { $gt: 0, $lt: 10 } });
  const outOfStockProducts = await Product.countDocuments({ active: true, stock: 0 });

  // Recent Orders & Customers
  const recentOrders = await Order.find().sort('-createdAt').limit(6);
  const recentCustomers = await User.find({ role: 'customer' }).sort('-createdAt').limit(6);

  res.json({
    totalSales: totals?.sales || 0,
    totalOrders: totals?.orders || 0,
    todaySales: todaySales?.sales || 0,
    todayOrders: todaySales?.orders || 0,
    totalRevenue: totalRev,
    pendingOrders: statusCounts['Processing'] || statusCounts['Order Placed'] || 0,
    confirmedOrders: statusCounts['Order Confirmed'] || 0,
    packedOrders: statusCounts['Packed'] || 0,
    shippedOrders: statusCounts['Shipped'] || 0,
    deliveredOrders: statusCounts['Delivered'] || 0,
    cancelledOrders: statusCounts['Cancelled'] || 0,
    totalCustomers,
    totalProducts,
    lowStock: lowStockProducts,
    lowStockProducts,
    outOfStockProducts,
    totalExpenses: totalExp,
    netProfit,
    recentOrders,
    recentCustomers,
    statusCounts
  });
}));

router.get('/customers', asyncHandler(async (_req, res) => {
  const customers = await User.find({ role: 'customer' }).select('name email phone createdAt').sort('-createdAt').limit(500);
  res.json({ customers });
}));

// Recharts endpoints
router.get('/charts', asyncHandler(async (req, res) => {
  const { startDate, endDate } = req.query;

  // Monthly Revenue Chart
  const monthly = await query(
    `select substring(data->>'createdAt', 1, 7) as month,
            coalesce(sum((data->>'total')::numeric), 0)::float8 revenue,
            count(*)::int orders
     from silk.orders where data->>'status'<>'Cancelled'
     group by 1 order by 1 limit 12`
  );

  // Category performance
  const categoryPerf = await query(
    `select c.data->>'name' as category, count(p.id)::int count
     from silk.categories c
     left join silk.products p on p.data->>'category' = c.id
     group by 1 order by 2 desc`
  );

  // Daily Sales last 14 days
  const daily = await query(
    `select substring(data->>'createdAt', 1, 10) as date,
            coalesce(sum((data->>'total')::numeric), 0)::float8 sales
     from silk.orders where data->>'status'<>'Cancelled'
     group by 1 order by 1 desc limit 14`
  );

  res.json({
    monthlyRevenue: monthly,
    categoryPerformance: categoryPerf,
    dailySales: daily.reverse()
  });
}));

// ==========================================
// 2. STAFF & ROLE MANAGEMENT
// ==========================================
router.get('/staff', asyncHandler(async (_req, res) => {
  const staffMembers = await User.find({ role: { $ne: 'customer' } }).select('-passwordHash').sort('-createdAt');
  res.json({ staffMembers });
}));

router.post('/staff', asyncHandler(async (req, res) => {
  const { name, email, password, role, phone } = req.body;
  if (await User.exists({ email })) throw new HttpError(409, 'User with this email already exists');
  const user = await User.create({
    name,
    email: email.toLowerCase(),
    phone,
    role: role || 'Staff',
    passwordHash: await bcrypt.hash(password, 12),
    status: 'active'
  });
  await recordAuditLog(req, 'CREATE_STAFF', `Added staff ${user.email} with role ${user.role}`);
  res.status(201).json({ user });
}));

router.patch('/staff/:id', asyncHandler(async (req, res) => {
  const u = await User.findById(req.params.id);
  if (!u) throw new HttpError(404, 'Staff member not found');
  if (req.body.password) req.body.passwordHash = await bcrypt.hash(req.body.password, 12);
  Object.assign(u, req.body);
  await u.save();
  await recordAuditLog(req, 'UPDATE_STAFF', `Updated staff ${u.email}`);
  res.json({ user: u });
}));

router.delete('/staff/:id', asyncHandler(async (req, res) => {
  const u = await User.findByIdAndDelete(req.params.id);
  if (!u) throw new HttpError(404, 'Staff member not found');
  await recordAuditLog(req, 'DELETE_STAFF', `Removed staff ${u.email}`);
  res.status(204).end();
}));

// Audit activity logs
router.get('/activity-logs', asyncHandler(async (_req, res) => {
  const logs = await ActivityLog.find().sort('-createdAt').limit(100);
  res.json({ logs });
}));

// ==========================================
// 3. INVENTORY & SUPPLIERS
// ==========================================
router.get('/inventory', asyncHandler(async (_req, res) => {
  const products = await Product.find({ active: true }).populate('category', 'name').sort('stock');
  const logs = await InventoryLog.find().sort('-date').limit(100);

  // Valuation
  const totalValuation = products.reduce((acc, p) => acc + (p.stock || 0) * (p.price || 0), 0);
  const totalItems = products.reduce((acc, p) => acc + (p.stock || 0), 0);

  res.json({ products, logs, totalValuation, totalItems });
}));

router.post('/inventory/adjust', asyncHandler(async (req, res) => {
  const { productId, qty, type, reason } = req.body;
  const p = await Product.findById(productId);
  if (!p) throw new HttpError(404, 'Product not found');

  const delta = type === 'damaged' || type === 'sold' ? -Math.abs(qty) : Math.abs(qty);
  p.stock = Math.max(0, (p.stock || 0) + delta);
  await p.save();

  const log = await InventoryLog.create({
    product: p._id,
    productName: p.name,
    qty: delta,
    type,
    reason,
    user: req.user.name || 'Admin',
    date: new Date().toISOString()
  });

  await recordAuditLog(req, 'INVENTORY_ADJUST', `Adjusted stock for ${p.name} by ${delta} (${type})`);
  res.json({ product: p, log });
}));

// Suppliers
router.get('/suppliers', asyncHandler(async (_req, res) => {
  res.json({ suppliers: await Supplier.find().sort('name') });
}));

router.post('/suppliers', asyncHandler(async (req, res) => {
  const supplier = await Supplier.create(req.body);
  await recordAuditLog(req, 'CREATE_SUPPLIER', `Created supplier ${supplier.name}`);
  res.status(201).json({ supplier });
}));

router.patch('/suppliers/:id', asyncHandler(async (req, res) => {
  const s = await Supplier.findByIdAndUpdate(req.params.id, req.body, { returnDocument: 'after' });
  res.json({ supplier: s });
}));

router.delete('/suppliers/:id', asyncHandler(async (req, res) => {
  await Supplier.findByIdAndDelete(req.params.id);
  res.status(204).end();
}));

// ==========================================
// 4. FINANCIALS & EXPENSES
// ==========================================
router.get('/expenses', asyncHandler(async (_req, res) => {
  const expenses = await Expense.find().sort('-date');
  const totalExpense = expenses.reduce((acc, e) => acc + (Number(e.amount) || 0), 0);
  res.json({ expenses, totalExpense });
}));

router.post('/expenses', asyncHandler(async (req, res) => {
  const expense = await Expense.create({ ...req.body, date: req.body.date || new Date().toISOString() });
  await recordAuditLog(req, 'CREATE_EXPENSE', `Added expense ₹${expense.amount} for ${expense.description}`);
  res.status(201).json({ expense });
}));

router.delete('/expenses/:id', asyncHandler(async (req, res) => {
  await Expense.findByIdAndDelete(req.params.id);
  res.status(204).end();
}));

// ==========================================
// 5. RETURNS & REFUNDS
// ==========================================
router.get('/returns', asyncHandler(async (_req, res) => {
  const returns = await ReturnRequest.find().sort('-createdAt');
  res.json({ returns });
}));

router.post('/returns', asyncHandler(async (req, res) => {
  const ret = await ReturnRequest.create(req.body);
  res.status(201).json({ returnRequest: ret });
}));

router.patch('/returns/:id', asyncHandler(async (req, res) => {
  const ret = await ReturnRequest.findById(req.params.id);
  if (!ret) throw new HttpError(404, 'Return request not found');

  Object.assign(ret, req.body);
  await ret.save();

  if (req.body.status === 'Approved' && ret.orderId) {
    await Order.findByIdAndUpdate(ret.orderId, { status: 'Return Approved', returnStatus: 'Approved' });
  }

  await recordAuditLog(req, 'UPDATE_RETURN', `Updated return request ${ret.id} status to ${ret.status}`);
  res.json({ returnRequest: ret });
}));

// ==========================================
// 6. WEBSITE CUSTOMIZATION (CMS)
// ==========================================
router.get('/website', asyncHandler(async (_req, res) => {
  let settings = await WebsiteSetting.findById('main');
  if (!settings) {
    settings = await WebsiteSetting.create({ _id: 'main' });
  }
  res.json({ settings });
}));

router.post('/website', asyncHandler(async (req, res) => {
  let settings = await WebsiteSetting.findById('main');
  if (!settings) {
    settings = await WebsiteSetting.create({ _id: 'main', ...req.body });
  } else {
    Object.assign(settings, req.body);
    await settings.save();
  }
  await recordAuditLog(req, 'UPDATE_CMS', 'Updated website customization settings');
  res.json({ settings });
}));

// ==========================================
// 7. NOTIFICATIONS
// ==========================================
router.get('/notifications', asyncHandler(async (_req, res) => {
  const notifications = await Notification.find().sort('-createdAt').limit(50);
  const unreadCount = notifications.filter(n => !n.isRead).length;
  res.json({ notifications, unreadCount });
}));

router.patch('/notifications/:id/read', asyncHandler(async (req, res) => {
  const n = await Notification.findByIdAndUpdate(req.params.id, { isRead: true }, { returnDocument: 'after' });
  res.json({ notification: n });
}));

router.post('/notifications/mark-all-read', asyncHandler(async (_req, res) => {
  const notifications = await Notification.find({ isRead: false });
  for (const n of notifications) {
    n.isRead = true;
    await n.save();
  }
  res.json({ success: true });
}));

// ==========================================
// 8. PDF & EXCEL REPORTS GENERATION
// ==========================================
router.get('/reports/pdf/invoice/:orderId', asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.orderId);
  if (!order) throw new HttpError(404, 'Order not found');

  const doc = new PDFDocument({ margin: 40 });
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename=invoice-${order.orderNo}.pdf`);
  doc.pipe(res);

  doc.fontSize(22).fillColor('#54283B').text('SHIVANI SILKS', { align: 'center' });
  doc.fontSize(10).fillColor('#666666').text('Authentic Kanchipuram & Handloom Silk Sarees', { align: 'center' });
  doc.moveDown(1);
  doc.strokeColor('#D4AF37').lineWidth(2).moveTo(40, doc.y).lineTo(550, doc.y).stroke();
  doc.moveDown(1);

  doc.fontSize(14).fillColor('#252525').text(`INVOICE: ${order.orderNo}`);
  doc.fontSize(10).text(`Date: ${new Date(order.createdAt).toLocaleDateString('en-IN')}`);
  doc.text(`Payment Status: ${order.payment.status.toUpperCase()}`);
  doc.text(`Payment Method: ${order.payment.method.toUpperCase()}`);
  doc.moveDown(1);

  doc.fontSize(12).text('Shipping Address:', { underline: true });
  doc.fontSize(10).text(`${order.address.name}`);
  doc.text(`${order.address.line}, ${order.address.city}`);
  doc.text(`${order.address.state} - ${order.address.pin}`);
  doc.text(`Phone: ${order.address.phone}`);
  doc.moveDown(1);

  doc.fontSize(12).text('Items Ordered:', { underline: true });
  doc.moveDown(0.5);

  order.items.forEach(item => {
    doc.fontSize(10).text(`${item.name} (${item.size || 'Free size'}) x ${item.qty} - ₹${item.price * item.qty}`);
  });

  doc.moveDown(1);
  doc.fontSize(12).fillColor('#54283B').text(`Subtotal: ₹${order.subtotal}`);
  if (order.discount) doc.text(`Discount: -₹${order.discount}`);
  doc.text(`Shipping: ₹${order.shipping}`);
  doc.fontSize(14).text(`TOTAL AMOUNT: ₹${order.total}`, { bold: true });

  doc.end();
}));

router.get('/reports/excel/:type', asyncHandler(async (req, res) => {
  const { type } = req.params;
  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet(type.toUpperCase());

  if (type === 'products') {
    sheet.columns = [
      { header: 'ID', key: 'id', width: 25 },
      { header: 'Name', key: 'name', width: 30 },
      { header: 'Price', key: 'price', width: 12 },
      { header: 'MRP', key: 'mrp', width: 12 },
      { header: 'Stock', key: 'stock', width: 10 },
      { header: 'Active', key: 'active', width: 10 }
    ];
    const products = await Product.find();
    products.forEach(p => sheet.addRow({ id: p.id, name: p.name, price: p.price, mrp: p.mrp, stock: p.stock, active: p.active }));
  } else if (type === 'orders') {
    sheet.columns = [
      { header: 'Order No', key: 'orderNo', width: 20 },
      { header: 'Customer', key: 'customer', width: 25 },
      { header: 'Total (₹)', key: 'total', width: 15 },
      { header: 'Status', key: 'status', width: 18 },
      { header: 'Date', key: 'date', width: 20 }
    ];
    const orders = await Order.find();
    orders.forEach(o => sheet.addRow({ orderNo: o.orderNo, customer: o.address?.name || 'Guest', total: o.total, status: o.status, date: o.createdAt }));
  }

  res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  res.setHeader('Content-Disposition', `attachment; filename=shivani-silks-${type}.xlsx`);
  await workbook.xlsx.write(res);
  res.end();
}));

router.post('/uploads/sign', asyncHandler(async (_req, res) => {
  if (!env.CLOUDINARY_CLOUD_NAME || !env.CLOUDINARY_API_KEY || !env.CLOUDINARY_API_SECRET) {
    throw new HttpError(503, 'Image uploads are not configured');
  }
  const timestamp = Math.floor(Date.now() / 1000), folder = 'shivani-silks/products';
  const signature = crypto.createHash('sha1').update(`folder=${folder}&timestamp=${timestamp}${env.CLOUDINARY_API_SECRET}`).digest('hex');
  res.json({ cloudName: env.CLOUDINARY_CLOUD_NAME, apiKey: env.CLOUDINARY_API_KEY, timestamp, folder, signature });
}));

export default router;
