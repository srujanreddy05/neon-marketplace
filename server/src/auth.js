import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import { User } from './models.js';

let runtimeSecret = process.env.JWT_SECRET || '';
if (!runtimeSecret) {
  runtimeSecret = crypto.randomBytes(32).toString('hex');
  console.warn(
    'Warning: JWT_SECRET is not set in server/.env. Using a temporary secret (tokens reset on restart).'
  );
}

export function signToken(user) {
  return jwt.sign(
    { sub: String(user._id), role: user.role, email: user.email },
    runtimeSecret,
    { expiresIn: '7d' }
  );
}

export function serializeUser(user) {
  return {
    _id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    company: user.company || '',
    country: user.country || 'IN',
  };
}

async function resolveUserFromHeader(req) {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) return null;
  const token = header.slice(7).trim();
  if (!token) return null;
  const payload = jwt.verify(token, runtimeSecret);
  const user = await User.findById(payload.sub).select('-passwordHash');
  return user || null;
}

export async function optionalAuth(req, res, next) {
  try {
    req.user = await resolveUserFromHeader(req);
  } catch {
    req.user = null;
  }
  next();
}

export async function requireAuth(req, res, next) {
  try {
    const user = await resolveUserFromHeader(req);
    if (!user) {
      return res.status(401).json({ error: 'Please sign in to continue.' });
    }
    req.user = user;
    next();
  } catch {
    return res.status(401).json({ error: 'Session expired or invalid. Please sign in again.' });
  }
}

export function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ error: 'You do not have permission for this action.' });
    }
    next();
  };
}