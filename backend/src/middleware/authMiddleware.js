import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

/**
 * Verifies the Bearer JWT and attaches the active user to req.user.
 */
export const protect = asyncHandler(async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw new AppError('Authentication required. Please provide a Bearer token.', 401);
  }

  const token = authHeader.split(' ')[1];
  const secret = process.env.JWT_SECRET || 'dev_fallback_secret_change_in_production';

  let decoded;
  try {
    decoded = jwt.verify(token, secret);
  } catch {
    throw new AppError('Invalid or expired authentication token.', 401);
  }

  const user = await User.findById(decoded.id);
  if (!user) {
    throw new AppError('User account associated with this token no longer exists.', 401);
  }

  if (!user.isActive) {
    throw new AppError('Your account has been suspended. Please contact an administrator.', 403);
  }

  req.user = user;
  next();
});

/**
 * Restricts route access to one or more specified roles.
 */
export function authorize(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return next(
        new AppError(
          `Access denied. Required role: ${roles.join(' or ')}.`,
          403
        )
      );
    }
    return next();
  };
}

/**
 * Ensures seller accounts are approved by an Admin before listing or editing products.
 */
export function requireApprovedSeller(req, res, next) {
  if (req.user.role === 'admin') return next();
  if (req.user.role === 'seller' && req.user.sellerProfile?.isApproved) {
    return next();
  }
  return next(
    new AppError(
      'Your seller store is pending Admin approval before you can manage products.',
      403
    )
  );
}
