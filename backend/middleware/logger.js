/**
 * Practical No. 5: Express.js Request Logger Middleware
 * Signature: (req, res, next)
 */
const requestLogger = (req, res, next) => {
  const timestamp = new Date().toISOString();
  console.log(`[API Request] ${req.method} ${req.originalUrl || req.url} - ${timestamp}`);
  next();
};

module.exports = requestLogger;

