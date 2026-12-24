import { Router } from 'express';
import crypto from 'node:crypto';
import { z } from 'zod';
import { Product } from '../models/Product.js';
import { Category } from '../models/Category.js';
import { HttpError, asyncHandler, escapeRegex, slugify, validate } from '../utils/http.js';
import { requireAdmin, recordAuditLog } from '../middleware/auth.js';

const router = Router();
const oid = z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid id');
const num = z.coerce.number().min(0);

const listQuery = z.object({
  q: z.string().trim().max(80).optional(),
  category: z.string().trim().max(60).optional(),
  minPrice: num.optional(), maxPrice: num.optional(),
  size: z.string().trim().max(10).optional(),
  flag: z.enum(['new', 'best', 'featured']).optional(),
  sort: z.enum(['newest', 'price_asc', 'price_desc', 'discount']).default('newest'),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(12),
  includeInactive: z.coerce.boolean().optional(),
});

router.get('/', validate(listQuery, 'query'), asyncHandler(async (req, res) => {
  const { q, category, minPrice, maxPrice, size, flag, sort, page, limit, includeInactive } = req.query;
  const filter = includeInactive ? {} : { active: true };

  if (q) filter.name = { $regex: escapeRegex(q), $options: 'i' };
  if (category) {
    const c = await Category.findOne({ slug: category });
    filter.category = c ? c._id : null;
  }
  if (minPrice !== undefined || maxPrice !== undefined) {
    filter.price = {};
    if (minPrice !== undefined) filter.price.$gte = minPrice;
    if (maxPrice !== undefined) filter.price.$lte = maxPrice;
  }
  if (size) filter.sizes = size;
  if (flag === 'new') filter.isNewArrival = true;
  if (flag === 'best') filter.isBestSeller = true;
  if (flag === 'featured') filter.isFeatured = true;

  const sorts = { newest: { createdAt: -1 }, price_asc: { price: 1 }, price_desc: { price: -1 }, discount: { createdAt: -1 } };
  let items = await Product.find(filter).populate('category', 'name slug').sort(sorts[sort])
    .skip(sort === 'discount' ? 0 : (page - 1) * limit).limit(sort === 'discount' ? 500 : limit);
  const total = await Product.countDocuments(filter);

  if (sort === 'discount') {
    items = items.sort((a, b) => (1 - b.price / b.mrp) - (1 - a.price / a.mrp)).slice((page - 1) * limit, page * limit);
  }
  res.json({ items, page, pages: Math.ceil(total / limit), total });
}));

router.get('/:slug', asyncHandler(async (req, res) => {
  const p = await Product.findOne({ slug: req.params.slug, active: true }).populate('category', 'name slug');
  if (!p) throw new HttpError(404, 'Product not found');
  res.json({ product: p });
}));

const image = z.object({
  url: z.string().url().refine(
    (u) => u.startsWith('https://res.cloudinary.com/') || u.startsWith('https://images.unsplash.com/'),
    'Images must be hosted on Cloudinary or Unsplash'
  ),
  publicId: z.string().max(200).optional(),
});

const productBase = z.object({
  name: z.string().trim().min(2).max(140),
  sku: z.string().trim().max(50).optional(),
  category: oid,
  subcategory: z.string().trim().max(60).optional(),
  description: z.string().trim().max(4000).default(''),
  materialFabric: z.string().trim().max(100).optional(),
  price: z.number().min(0),
  mrp: z.number().min(0),
  costPrice: z.number().min(0).optional(),
  stock: z.number().int().min(0),
  weight: z.string().trim().max(30).optional(),
  sareeLength: z.string().trim().max(30).optional(),
  blouseIncluded: z.boolean().default(true),
  washCare: z.string().trim().max(200).optional(),
  returnEligible: z.boolean().default(true),
  sizes: z.array(z.string().trim().max(10)).max(12).default([]),
  colours: z.array(z.object({ name: z.string().trim().max(30), hex: z.string().regex(/^#[0-9a-fA-F]{6}$/) })).max(12).default([]),
  images: z.array(image).max(12).default([]),
  videoUrl: z.string().url().optional().or(z.literal('')),
  isNewArrival: z.boolean().default(false),
  isBestSeller: z.boolean().default(false),
  isFeatured: z.boolean().default(false),
  active: z.boolean().default(true),
});

const productBody = productBase.superRefine((d, ctx) => {
  if (d.price > d.mrp) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: 'Selling price cannot exceed MRP',
      path: ['price'],
    });
  }
});

router.post('/', requireAdmin, validate(productBody), asyncHandler(async (req, res) => {
  if (!(await Category.exists({ _id: req.body.category }))) throw new HttpError(400, 'Category does not exist');
  const slug = `${slugify(req.body.name)}-${crypto.randomBytes(3).toString('hex')}`;
  const sku = req.body.sku || `SS-SKU-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
  const product = await Product.create({ ...req.body, slug, sku });

  await recordAuditLog(req, 'CREATE_PRODUCT', `Created product ${product.name}`);
  res.status(201).json({ product });
}));

router.patch('/:id', requireAdmin, asyncHandler(async (req, res) => {
  const p = await Product.findById(req.params.id);
  if (!p) throw new HttpError(404, 'Product not found');
  const parsed = productBase.partial().parse(req.body);
  p.set(Object.fromEntries(Object.entries(parsed).filter(([key]) => Object.hasOwn(req.body, key))));
  await p.save();

  await recordAuditLog(req, 'UPDATE_PRODUCT', `Updated product ${p.name}`);
  res.json({ product: p });
}));

router.post('/:id/duplicate', requireAdmin, asyncHandler(async (req, res) => {
  const p = await Product.findById(req.params.id);
  if (!p) throw new HttpError(404, 'Product not found');

  const { _id, slug, ...rest } = p.toJSON();
  const newName = `${p.name} (Copy)`;
  const newSlug = `${slugify(newName)}-${crypto.randomBytes(3).toString('hex')}`;
  const newSku = `SS-SKU-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;

  const duplicated = await Product.create({ ...rest, name: newName, slug: newSlug, sku: newSku });
  await recordAuditLog(req, 'DUPLICATE_PRODUCT', `Duplicated product ${p.name}`);
  res.status(201).json({ product: duplicated });
}));

router.patch('/:id/restore', requireAdmin, asyncHandler(async (req, res) => {
  const p = await Product.findByIdAndUpdate(req.params.id, { active: true }, { returnDocument: 'after' });
  if (!p) throw new HttpError(404, 'Product not found');
  await recordAuditLog(req, 'RESTORE_PRODUCT', `Restored product ${p.name}`);
  res.json({ product: p });
}));

router.delete('/:id', requireAdmin, asyncHandler(async (req, res) => {
  // Soft delete keeps old orders readable.
  const p = await Product.findByIdAndUpdate(req.params.id, { active: false });
  if (!p) throw new HttpError(404, 'Product not found');
  await recordAuditLog(req, 'DELETE_PRODUCT', `Soft deleted product ${p.name}`);
  res.status(204).end();
}));

export default router;
