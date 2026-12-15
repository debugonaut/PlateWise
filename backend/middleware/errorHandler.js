/**
 * Express centralized error-handling middleware.
 * Catches all uncaught errors in async/sync route handlers.
 */
const errorHandler = (err, req, res, next) => {
  console.error('[Server Error Handler]', err.stack || err.message || err);

  // Multer upload errors (file too large, bad field) are client errors.
  const isMulterError = err && err.name === 'MulterError';
  const isJsonSyntax = err && err.type === 'entity.parse.failed';

  const statusCode = isMulterError || isJsonSyntax
    ? 400
    : err.statusCode || (res.statusCode && res.statusCode !== 200 ? res.statusCode : 500);

  res.status(statusCode).json({
    success: false,
    error: err.message || 'Internal Server Error',
    timestamp: new Date().toISOString(),
  });
};

module.exports = errorHandler;
