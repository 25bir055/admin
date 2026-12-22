import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { User } from '../models/User.js';
import { ActivityLog } from '../models/ActivityLog.js';
import { HttpError, asyncHandler } from '../utils/http.js';

export const ADMIN_ROLES = ['admin', 'Super Admin', 'Manager', 'Staff', 'Accountant', 'Inventory Manager'];

export const requireAuth = asyncHandler(async (req, _res, next) => {
  const [scheme, token] = (req.headers.authorization || '').split(' ');
  if (scheme === 'Bearer' && token) {
    try {
      const payload = jwt.verify(token, env.JWT_SECRET);
      const user = await User.findById(payload.sub).select('-passwordHash -resetTokenHash -resetTokenExpires');
      if (user) {
        if (user.status === 'blocked') {
          throw new HttpError(403, 'Your account has been blocked by administrator.');
        }
        req.user = user;
        return next();
      }
    } catch (e) {
      if (e instanceof HttpError) throw e;
      // token invalid or expired
    }
  }
  
  throw new HttpError(401, 'Sign in required');
});

export function checkoutAuth(req, res, next) {
  const key = req.get('X-Guest-Key');
  if (req.headers.authorization || !/^[a-f0-9-]{36}$/.test(key || '')) return requireAuth(req, res, next);
  const id = 'guest-' + crypto.createHmac('sha256', env.JWT_SECRET).update(key).digest('hex');
  req.user = { id, _id: id, role: 'guest' };
  next();
}

const adminOnly = (req, _res, next) => {
  if (req.user && ADMIN_ROLES.includes(req.user.role)) {
    return next();
  }
  return next(new HttpError(403, 'Admin access required'));
};

export const requireAdmin = [requireAuth, adminOnly];

export const requireRole = (allowedRoles = []) => [
  requireAuth,
  (req, _res, next) => {
    if (req.user?.role === 'admin' || req.user?.role === 'Super Admin' || allowedRoles.includes(req.user?.role)) {
      return next();
    }
    return next(new HttpError(403, `Access denied for role: ${req.user?.role}`));
  }
];

export async function recordAuditLog(req, action, target = '') {
  try {
    if (req.user) {
      await ActivityLog.create({
        userName: req.user.name || 'Admin',
        userEmail: req.user.email || '',
        action,
        target,
        ip: req.ip || req.socket.remoteAddress || ''
      });
    }
  } catch (err) {
    console.error('Failed to log audit activity:', err);
  }
}
