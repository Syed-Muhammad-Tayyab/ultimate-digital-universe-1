import rateLimit from 'express-rate-limit';
import { config } from '../config.js';

const json = (message) => ({ error: message });

export const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, limit: 600, standardHeaders: 'draft-7', legacyHeaders: false,
  message: json('Too many requests. Please slow down.'),
});
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, limit: 20, standardHeaders: 'draft-7', legacyHeaders: false,
  message: json('Too many sign-in attempts. Try again in a few minutes.'),
});
export const writeLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, limit: 30, standardHeaders: 'draft-7', legacyHeaders: false,
  message: json('Too many submissions from this network. Try again later.'),
});

/**
 * CSRF defence for cookie auth: state-changing requests must come from an allowed
 * origin (or same host). SameSite=Lax cookies already block most cross-site posts.
 */
export function originGuard(req, res, next) {
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return next();
  const origin = req.get('origin');
  if (!origin) return next(); // non-browser clients (curl, server-to-server)
  try {
    const o = new URL(origin);
    const sameHost = o.host === req.get('host');
    const allowed = config.clientUrls.some((u) => new URL(u).origin === o.origin);
    if (sameHost || allowed) return next();
  } catch { /* fallthrough */ }
  return res.status(403).json({ error: 'Cross-origin request blocked.' });
}
