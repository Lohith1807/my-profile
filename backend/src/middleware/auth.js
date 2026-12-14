import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { UnauthorizedError, ForbiddenError } from '../exceptions/AppError.js';

export function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';

  if (!token) {
    return next(new UnauthorizedError('Unauthorized. Please log in.'));
  }

  try {
    const decoded = jwt.verify(token, env.jwtSecret);
    req.user = decoded;
    return next();
  } catch {
    return next(new UnauthorizedError('Session expired or invalid token. Please log in again.'));
  }
}

export function authorize(...roles) {
  return (req, res, next) => {
    if (!req.user || (roles.length > 0 && !roles.includes(req.user.role))) {
      return next(new ForbiddenError('Insufficient permissions.'));
    }
    return next();
  };
}
