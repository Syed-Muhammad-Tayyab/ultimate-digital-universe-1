import jwt from 'jsonwebtoken';
import { config } from '../config.js';
import { one } from '../db.js';
import { HttpError, ROLE_RANK } from '../utils/helpers.js';

export const COOKIE = 'udu_session';

export function issueSession(res, user) {
  const token = jwt.sign({ sub: user.id, role: user.role }, config.jwtSecret, {
    expiresIn: `${config.jwtExpiresDays}d`,
  });
  res.cookie(COOKIE, token, {
    httpOnly: true,
    secure: config.httpsOnly,
    sameSite: 'lax',
    maxAge: config.jwtExpiresDays * 864e5,
    path: '/',
  });
}

export function clearSession(res) {
  res.clearCookie(COOKIE, { path: '/' });
}

/** Attaches req.user when a valid session cookie is present. Never fails. */
export async function attachUser(req, _res, next) {
  const token = req.cookies?.[COOKIE];
  if (!token) return next();
  try {
    const payload = jwt.verify(token, config.jwtSecret);
    const user = await one(
      'SELECT id, name, email, role, avatar_url, bio, theme, is_active, created_at FROM users WHERE id = $1',
      [payload.sub],
    );
    if (user && user.is_active) req.user = user;
  } catch {
    /* invalid/expired token → anonymous */
  }
  next();
}

export function requireAuth(req, _res, next) {
  if (!req.user) return next(new HttpError(401, 'Please sign in to continue.'));
  next();
}

export const requireRole = (min) => (req, _res, next) => {
  if (!req.user) return next(new HttpError(401, 'Please sign in to continue.'));
  if ((ROLE_RANK[req.user.role] ?? -1) < ROLE_RANK[min]) {
    return next(new HttpError(403, 'You do not have permission to do that.'));
  }
  next();
};
