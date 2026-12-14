import helmet from 'helmet';

export const securityMiddleware = helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' },
  contentSecurityPolicy: false
});

export function noStoreMiddleware(req, res, next) {
  res.setHeader('Cache-Control', 'no-store');
  next();
}
