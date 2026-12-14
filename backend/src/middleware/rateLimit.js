import { getDb } from '../config/database.js';
import { TooManyRequestsError } from '../exceptions/AppError.js';

/**
 * Stateless DB-backed sliding/fixed window rate limiter using MongoDB TTL index.
 */
export function createRateLimiter({ keyPrefix, windowMs, max }) {
  return async (req, res, next) => {
    try {
      const { db } = await getDb();
      if (!db) return next();

      const ip = (req.headers['x-forwarded-for'] || req.socket?.remoteAddress || 'unknown')
        .toString()
        .split(',')[0]
        .trim();

      const windowBucket = Math.floor(Date.now() / windowMs);
      const docId = `${keyPrefix}:${ip}:${windowBucket}`;
      const expiresAt = new Date((windowBucket + 1) * windowMs + 5000);

      const result = await db.collection('rate_limits').findOneAndUpdate(
        { _id: docId },
        {
          $inc: { count: 1 },
          $setOnInsert: { expiresAt }
        },
        { upsert: true, returnDocument: 'after' }
      );

      const currentCount = result?.count ?? 1;
      if (currentCount > max) {
        return next(new TooManyRequestsError('Too many requests. Please wait and try again.'));
      }
      return next();
    } catch {
      return next();
    }
  };
}

export const globalRateLimiter = createRateLimiter({
  keyPrefix: 'global',
  windowMs: 60 * 1000,
  max: 120
});

export const authRateLimiter = createRateLimiter({
  keyPrefix: 'auth',
  windowMs: 60 * 1000,
  max: 15
});
