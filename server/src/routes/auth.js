import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { one, query } from '../db.js';
import { asyncH, cleanText, HttpError, ROLE_RANK } from '../utils/helpers.js';
import { validate } from '../middleware/validate.js';
import { clearSession, issueSession, requireAuth } from '../middleware/auth.js';
import { authLimiter } from '../middleware/security.js';
import { logActivity } from '../utils/activity.js';

const r = Router();

const password = z.string().min(8, 'Use at least 8 characters').max(128)
  .regex(/[A-Za-z]/, 'Include a letter').regex(/[0-9]/, 'Include a number');
const email = z.string().trim().toLowerCase().email('Enter a valid email').max(160);

const PUBLIC_FIELDS = 'id, name, email, role, avatar_url, bio, theme, created_at';

r.post('/register', authLimiter, validate(z.object({
  name: z.string().trim().min(2, 'Name is too short').max(80),
  email,
  password,
})), asyncH(async (req, res) => {
  const exists = await one('SELECT 1 FROM users WHERE email = $1', [req.body.email]);
  if (exists) throw new HttpError(409, 'An account with this email already exists.');
  const hash = await bcrypt.hash(req.body.password, 12);
  const user = await one(
    `INSERT INTO users (name, email, password_hash) VALUES ($1,$2,$3) RETURNING ${PUBLIC_FIELDS}`,
    [cleanText(req.body.name), req.body.email, hash],
  );
  issueSession(res, user);
  res.status(201).json({ user });
}));

async function login(req, res, minRole) {
  const row = await one('SELECT * FROM users WHERE email = $1', [req.body.email]);
  // Constant-ish work even when the user does not exist
  const ok = await bcrypt.compare(req.body.password, row?.password_hash || '$2a$12$invalidinvalidinvalidinvalidinvalidinvalidinvalidinv');
  if (!row || !ok) throw new HttpError(401, 'Incorrect email or password.');
  if (!row.is_active) throw new HttpError(403, 'This account has been deactivated.');
  if (minRole && ROLE_RANK[row.role] < ROLE_RANK[minRole]) throw new HttpError(403, 'This account does not have admin access.');
  await query('UPDATE users SET last_login_at = now() WHERE id = $1', [row.id]);
  const user = await one(`SELECT ${PUBLIC_FIELDS} FROM users WHERE id = $1`, [row.id]);
  issueSession(res, user);
  req.user = user;
  if (minRole) await logActivity(req, 'login', 'admin', user.id, `${user.email} signed in to the admin panel`);
  res.json({ user });
}

const loginSchema = z.object({ email, password: z.string().min(1, 'Enter your password').max(128) });
r.post('/login', authLimiter, validate(loginSchema), asyncH((req, res) => login(req, res)));
r.post('/admin/login', authLimiter, validate(loginSchema), asyncH((req, res) => login(req, res, 'editor')));

r.post('/logout', (req, res) => { clearSession(res); res.json({ ok: true }); });

r.get('/me', (req, res) => res.json({ user: req.user || null }));

r.put('/me', requireAuth, validate(z.object({
  name: z.string().trim().min(2).max(80).optional(),
  bio: z.string().trim().max(280).optional().nullable(),
  avatar_url: z.string().trim().max(500).optional().nullable()
    .refine((v) => !v || v.startsWith('/uploads/') || /^https:\/\//.test(v), 'Must be an https URL'),
  theme: z.string().regex(/^(light|dark)-(orange|violet|aurora|ocean|emerald|rose|crimson|indigo|sky|lime|gold|teal)$/, 'Unknown theme').optional(),
})), asyncH(async (req, res) => {
  const b = req.body;
  const user = await one(
    `UPDATE users SET name = COALESCE($2, name), bio = COALESCE($3, bio),
       avatar_url = COALESCE($4, avatar_url), theme = COALESCE($5, theme)
     WHERE id = $1 RETURNING ${PUBLIC_FIELDS}`,
    [req.user.id, b.name ? cleanText(b.name) : null, b.bio !== undefined ? cleanText(b.bio) : null, b.avatar_url ?? null, b.theme ?? null],
  );
  res.json({ user });
}));

r.put('/me/password', requireAuth, authLimiter, validate(z.object({
  currentPassword: z.string().min(1).max(128),
  newPassword: password,
})), asyncH(async (req, res) => {
  const row = await one('SELECT password_hash FROM users WHERE id = $1', [req.user.id]);
  if (!(await bcrypt.compare(req.body.currentPassword, row.password_hash))) {
    throw new HttpError(400, 'Your current password is incorrect.', { fields: { currentPassword: 'Incorrect password' } });
  }
  await query('UPDATE users SET password_hash = $2 WHERE id = $1', [req.user.id, await bcrypt.hash(req.body.newPassword, 12)]);
  await logActivity(req, 'update', 'user', req.user.id, 'Changed password');
  res.json({ ok: true });
}));

export default r;
