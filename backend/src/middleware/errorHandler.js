import { logger } from '../utils/logger.js';

export function errorHandler(err, req, res, _next) {
  const statusCode = err.statusCode || (err.name === 'MulterError' ? 400 : 500);
  const internalMessage = err.message || 'Internal server error';

  if (statusCode >= 500) {
    logger.error('Unhandled API error', {
      method: req.method,
      path: req.originalUrl,
      statusCode,
      error: internalMessage
    });

    return res.status(statusCode).json({
      error: err.publicMessage || 'Something went wrong. Please try again later.',
      code: 'INTERNAL_ERROR'
    });
  }

  res.status(statusCode).json({
    error: internalMessage,
    code: err.code || 'INTERNAL_ERROR'
  });
}
