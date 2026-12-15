const bcrypt = require('bcryptjs');
const User = require('../models/User');
const { getMongoStatus } = require('../config/db');
const { signToken } = require('../config/auth');

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// Fixed demo account for walkthroughs and judging.
const DEMO_EMAIL = 'demo@platewise.app';
const DEMO_PASSWORD = 'platewise123';

// In-memory fallback used only when MongoDB is unreachable.
const memoryUsers = [];

const useMongo = () => Boolean(User && getMongoStatus());

const publicUser = (doc) => {
  const raw = doc && doc.toJSON ? doc.toJSON() : doc;
  return { id: String(raw.id || raw._id), name: raw.name || '', email: raw.email };
};

const validateCredentials = ({ email, password, name }, { requireName = false } = {}) => {
  const cleanEmail = String(email || '').trim().toLowerCase();
  if (!cleanEmail) return 'Email is required.';
  if (!EMAIL_RE.test(cleanEmail)) return 'Enter a valid email address.';
  if (!password || typeof password !== 'string') return 'Password is required.';
  if (password.length < 8) return 'Password must be at least 8 characters long.';
  if (password.length > 128) return 'Password is too long.';
  if (requireName && name !== undefined && typeof name !== 'string') return 'Name is not valid.';
  return null;
};

const findUserByEmail = async (email) => {
  if (useMongo()) {
    return User.findOne({ email });
  }
  return memoryUsers.find((u) => u.email === email) || null;
};

const findUserById = async (id) => {
  if (useMongo()) {
    try {
      return await User.findById(id);
    } catch {
      return null;
    }
  }
  return memoryUsers.find((u) => u.id === id) || null;
};

/**
 * POST /api/auth/register
 */
const register = async (req, res, next) => {
  try {
    const { email, password, name = '' } = req.body || {};
    const error = validateCredentials({ email, password, name }, { requireName: true });
    if (error) return res.status(400).json({ success: false, error });

    const cleanEmail = String(email).trim().toLowerCase();
    const cleanName = String(name || '').trim().slice(0, 60);

    const existing = await findUserByEmail(cleanEmail);
    if (existing) {
      return res.status(409).json({
        success: false,
        error: 'An account with this email already exists. Sign in instead.',
      });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    let user;
    if (useMongo()) {
      try {
        const doc = await User.create({ email: cleanEmail, passwordHash, name: cleanName });
        user = publicUser(doc);
      } catch (err) {
        if (err.code === 11000) {
          return res.status(409).json({
            success: false,
            error: 'An account with this email already exists. Sign in instead.',
          });
        }
        console.error('[Auth] MongoDB register failed:', err.message);
        return res.status(500).json({ success: false, error: 'Could not create the account right now.' });
      }
    } else {
      const doc = {
        id: `user-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        email: cleanEmail,
        name: cleanName,
        passwordHash,
      };
      memoryUsers.push(doc);
      user = publicUser(doc);
    }

    const token = signToken(user);
    return res.status(201).json({
      success: true,
      message: 'Account created.',
      token,
      user,
    });
  } catch (err) {
    return next(err);
  }
};

/**
 * POST /api/auth/login
 */
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body || {};
    const cleanEmail = String(email || '').trim().toLowerCase();
    if (!cleanEmail || !password) {
      return res.status(400).json({ success: false, error: 'Email and password are required.' });
    }

    const record = await findUserByEmail(cleanEmail);
    const hash = record ? record.passwordHash : null;
    const ok = hash ? await bcrypt.compare(String(password), hash) : false;

    if (!record || !ok) {
      return res.status(401).json({ success: false, error: 'Incorrect email or password.' });
    }

    const user = publicUser(record);
    const token = signToken(user);
    return res.status(200).json({ success: true, token, user });
  } catch (err) {
    return next(err);
  }
};

/**
 * GET /api/auth/me
 */
const me = async (req, res, next) => {
  try {
    const doc = await findUserById(req.user.id);
    if (!doc) {
      return res.status(401).json({ success: false, error: 'Account not found. Please sign in again.' });
    }
    return res.status(200).json({ success: true, user: publicUser(doc) });
  } catch (err) {
    return next(err);
  }
};

/**
 * Make sure the demo account exists on every server start.
 * Safe to call repeatedly: it does nothing if the account is already there.
 */
const ensureDemoUser = async () => {
  try {
    const existing = await findUserByEmail(DEMO_EMAIL);
    if (existing) return;
    const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);
    if (useMongo()) {
      await User.create({ email: DEMO_EMAIL, passwordHash, name: 'Demo Chef' });
    } else {
      memoryUsers.push({
        id: `user-demo-${Date.now()}`,
        email: DEMO_EMAIL,
        name: 'Demo Chef',
        passwordHash,
      });
    }
    console.log(`[Auth] Demo account ready: ${DEMO_EMAIL}`);
  } catch (err) {
    console.warn('[Auth] Could not create demo account:', err.message);
  }
};

module.exports = {
  register,
  login,
  me,
  ensureDemoUser,
  DEMO_EMAIL,
  DEMO_PASSWORD,
};
