const jwt = require('jsonwebtoken');

const JWT_EXPIRES_IN = '7d';

const getSecret = () =>
  process.env.JWT_SECRET || 'platewise-dev-secret-change-me-in-env';

const signToken = (user) =>
  jwt.sign(
    { sub: String(user.id), email: user.email },
    getSecret(),
    { expiresIn: JWT_EXPIRES_IN }
  );

// Express middleware: requires a valid "Authorization: Bearer <token>" header.
const requireAuth = (req, res, next) => {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7).trim() : '';
  if (!token) {
    return res.status(401).json({ success: false, error: 'Please sign in to continue.' });
  }
  try {
    const payload = jwt.verify(token, getSecret());
    req.user = { id: String(payload.sub), email: payload.email };
    return next();
  } catch (err) {
    return res.status(401).json({ success: false, error: 'Your session has expired. Please sign in again.' });
  }
};

module.exports = {
  signToken,
  requireAuth,
};
