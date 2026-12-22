import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import crypto from 'node:crypto';
import speakeasy from 'speakeasy';
import qrcode from 'qrcode';
import { z } from 'zod';
import { env } from '../config/env.js';
import { User } from '../models/User.js';
import { HttpError, asyncHandler, validate } from '../utils/http.js';
import { requireAuth, recordAuditLog } from '../middleware/auth.js';

const router = Router();
const email = z.string().trim().toLowerCase().email().max(120);
const password = z.string().min(8).max(72).regex(/[A-Za-z]/, 'Needs a letter').regex(/\d/, 'Needs a number');

const registerSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email,
  phone: z.string().regex(/^[6-9]\d{9}$/, 'Enter a 10-digit mobile number').optional(),
  password,
});

const loginSchema = z.object({
  email,
  password: z.string().min(1).max(72),
  otp: z.string().length(6).optional()
});

const sign = (user) => jwt.sign({ sub: user.id, role: user.role }, env.JWT_SECRET, { expiresIn: env.JWT_EXPIRES_IN });
const DUMMY_HASH = bcrypt.hashSync('not-a-real-password', 12);

router.post('/register', validate(registerSchema), asyncHandler(async (req, res) => {
  const { name, email, phone, password } = req.body;
  if (await User.exists({ email })) throw new HttpError(409, 'An account with this email already exists');
  // Role is never taken from public request: default everyone to customer
  const user = await User.create({ name, email, phone, passwordHash: await bcrypt.hash(password, 12), role: 'customer' });
  res.status(201).json({ token: sign(user), user });
}));

router.post('/login', validate(loginSchema), asyncHandler(async (req, res) => {
  const user = await User.findOne({ email: req.body.email });
  const ok = await bcrypt.compare(req.body.password, user?.passwordHash || DUMMY_HASH);
  if (!user || !ok) throw new HttpError(401, 'Incorrect email or password');

  if (user.status === 'blocked') throw new HttpError(403, 'Account is blocked. Contact support.');

  // If 2FA is enabled for admin account
  if (user.twoFactorEnabled) {
    if (!req.body.otp) {
      return res.json({ requires2FA: true, message: '2FA authentication required. Please enter 6-digit code.' });
    }
    const verified = speakeasy.totp.verify({
      secret: user.twoFactorSecret,
      encoding: 'base32',
      token: req.body.otp
    });
    if (!verified) throw new HttpError(401, 'Invalid 2FA authentication code');
  }

  // Record login history
  const loginEntry = { at: new Date().toISOString(), ip: req.ip || req.socket.remoteAddress };
  user.loginHistory = [(loginEntry), ...(user.loginHistory || []).slice(0, 19)];
  await user.save();

  await recordAuditLog(req, 'LOGIN', `User ${user.email} logged in`);

  res.json({ token: sign(user), user });
}));

router.get('/me', requireAuth, (req, res) => res.json({ user: req.user }));

// 2FA Setup for Admins
router.post('/2fa/setup', requireAuth, asyncHandler(async (req, res) => {
  const secret = speakeasy.generateSecret({ name: `Shivani Silks Admin (${req.user.email})` });
  req.user.tempTwoFactorSecret = secret.base32;
  await req.user.save();
  const qrCodeUrl = await qrcode.toDataURL(secret.otpauth_url);
  res.json({ secret: secret.base32, qrCodeUrl });
}));

router.post('/2fa/verify', requireAuth, validate(z.object({ otp: z.string().length(6) })), asyncHandler(async (req, res) => {
  const secret = req.user.tempTwoFactorSecret || req.user.twoFactorSecret;
  if (!secret) throw new HttpError(400, '2FA setup was not initiated');

  const verified = speakeasy.totp.verify({
    secret,
    encoding: 'base32',
    token: req.body.otp
  });

  if (!verified) throw new HttpError(400, 'Invalid verification code');

  req.user.twoFactorSecret = secret;
  req.user.twoFactorEnabled = true;
  req.user.tempTwoFactorSecret = undefined;
  await req.user.save();

  await recordAuditLog(req, '2FA_ENABLED', `User ${req.user.email} enabled 2FA`);
  res.json({ message: '2FA enabled successfully', user: req.user });
}));

router.post('/2fa/disable', requireAuth, validate(z.object({ password: z.string() })), asyncHandler(async (req, res) => {
  const ok = await bcrypt.compare(req.body.password, req.user.passwordHash);
  if (!ok) throw new HttpError(401, 'Incorrect password');
  req.user.twoFactorEnabled = false;
  req.user.twoFactorSecret = undefined;
  await req.user.save();
  await recordAuditLog(req, '2FA_DISABLED', `User ${req.user.email} disabled 2FA`);
  res.json({ message: '2FA disabled successfully' });
}));

router.post('/forgot-password', validate(z.object({ email })), asyncHandler(async (req, res) => {
  const user = await User.findOne({ email: req.body.email });
  if (user) {
    const token = crypto.randomBytes(32).toString('hex');
    user.resetTokenHash = crypto.createHash('sha256').update(token).digest('hex');
    user.resetTokenExpires = new Date(Date.now() + 30 * 60 * 1000);
    await user.save();
    if (env.NODE_ENV === 'development') console.log(`[dev reset token for ${user.email}]: ${token}`);
  }
  res.json({ message: 'If an account exists for this email, a reset link has been generated.' });
}));

router.post('/reset-password', validate(z.object({ token: z.string().length(64), password })), asyncHandler(async (req, res) => {
  const hash = crypto.createHash('sha256').update(req.body.token).digest('hex');
  const user = await User.findOne({ resetTokenHash: hash, resetTokenExpires: { $gt: new Date() } });
  if (!user) throw new HttpError(400, 'Reset link is invalid or has expired');
  user.passwordHash = await bcrypt.hash(req.body.password, 12);
  user.resetTokenHash = undefined; user.resetTokenExpires = undefined;
  await user.save();
  res.json({ message: 'Password updated. Please log in.' });
}));

export default router;
