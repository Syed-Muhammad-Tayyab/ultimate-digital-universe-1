import { Router } from 'express';
import multer from 'multer';
import { z } from 'zod';
import { many, one, query } from '../db.js';
import { asyncH, cleanText, HttpError, numericIdParam, ROLE_RANK, slugify } from '../utils/helpers.js';
import { validate } from '../middleware/validate.js';
import { requireRole } from '../middleware/auth.js';
import { logActivity } from '../utils/activity.js';
import { saveImage } from '../services/storage.js';
import { getSettings, saveSetting, DEFAULT_SETTINGS } from '../services/settings.js';
import { verifyResourceLinks } from '../services/linkCheck.js';

const r = Router();
numericIdParam(r);
r.use(requireRole('editor'));

/* ── Dashboard ──────────────────────────────────────── */
r.get('/dashboard', asyncH(async (_req, res) => {
  const totals = await one(`SELECT
    (SELECT COUNT(*) FROM resources) AS resources,
    (SELECT COUNT(*) FROM resources WHERE status='published') AS published,
    (SELECT COUNT(*) FROM resources WHERE status='draft') AS drafts,
    (SELECT COUNT(*) FROM categories) AS categories,
    (SELECT COUNT(*) FROM subcategories) AS subcategories,
    (SELECT COUNT(*) FROM users) AS users,
    (SELECT COUNT(*) FROM users WHERE created_at >= now() - interval '7 days') AS new_users_7d,
    (SELECT COALESCE(SUM(clicks),0) FROM resources) AS clicks,
    (SELECT COUNT(*) FROM click_events WHERE created_at >= now() - interval '7 days') AS clicks_7d,
    (SELECT COUNT(*) FROM click_events WHERE created_at >= now() - interval '14 days' AND created_at < now() - interval '7 days') AS clicks_prev_7d,
    (SELECT COALESCE(SUM(views),0) FROM resources) AS views,
    (SELECT COUNT(*) FROM reports WHERE status='open') AS open_reports,
    (SELECT COUNT(*) FROM submissions WHERE status='pending') AS pending_submissions,
    (SELECT COUNT(*) FROM newsletter_subscribers WHERE status='subscribed') AS subscribers,
    (SELECT COUNT(*) FROM contact_messages WHERE status='new') AS new_messages,
    (SELECT COUNT(*) FROM resources WHERE link_status='broken') AS broken_links,
    (SELECT COUNT(*) FROM resources WHERE last_verified_at IS NULL) AS unverified`);
  const [popular, recent, trendingCategories, activity, daily] = await Promise.all([
    many(`SELECT r.id, r.name, r.slug, r.website_url, r.logo_url, r.brand_color, r.clicks, r.views, c.name AS category_name, c.color AS category_color
          FROM resources r JOIN categories c ON c.id=r.category_id ORDER BY r.clicks DESC, r.views DESC, r.popularity_boost DESC LIMIT 6`),
    many(`SELECT r.id, r.name, r.slug, r.website_url, r.logo_url, r.brand_color, r.status, r.created_at, c.name AS category_name
          FROM resources r JOIN categories c ON c.id=r.category_id ORDER BY r.created_at DESC LIMIT 6`),
    many(`SELECT c.id, c.name, c.color, c.icon,
            COALESCE(SUM(d.clicks),0) AS clicks, COALESCE(SUM(d.views),0) AS views
          FROM categories c LEFT JOIN resources r ON r.category_id = c.id
          LEFT JOIN resource_daily_stats d ON d.resource_id = r.id AND d.day >= CURRENT_DATE - 6
          GROUP BY c.id ORDER BY clicks DESC, views DESC, c.display_order LIMIT 6`),
    many(`SELECT a.*, u.name AS user_name FROM activity_logs a LEFT JOIN users u ON u.id=a.user_id ORDER BY a.created_at DESC LIMIT 8`),
    many(`SELECT to_char(g.day, 'YYYY-MM-DD') AS day, COALESCE(SUM(d.views),0) AS views, COALESCE(SUM(d.clicks),0) AS clicks
          FROM generate_series(CURRENT_DATE - 13, CURRENT_DATE, interval '1 day') AS g(day)
          LEFT JOIN resource_daily_stats d ON d.day = g.day::date GROUP BY g.day ORDER BY g.day`),
  ]);
  res.json({ totals, popular, recent, trendingCategories, activity, daily });
}));

/* ── Analytics ──────────────────────────────────────── */
r.get('/analytics', asyncH(async (req, res) => {
  const days = Math.min(Math.max(Number(req.query.days) || 30, 7), 365);
  const [daily, topResources, byCategory, pricing, platforms, signups, topSearches, zeroSearches, linkTypes] = await Promise.all([
    many(`SELECT to_char(g.day, 'YYYY-MM-DD') AS day, COALESCE(SUM(d.views),0) AS views, COALESCE(SUM(d.clicks),0) AS clicks
          FROM generate_series(CURRENT_DATE - ($1::int - 1), CURRENT_DATE, interval '1 day') AS g(day)
          LEFT JOIN resource_daily_stats d ON d.day = g.day::date GROUP BY g.day ORDER BY g.day`, [days]),
    many(`SELECT r.id, r.name, r.slug, r.website_url, r.logo_url, r.brand_color, c.name AS category_name,
            SUM(d.views) AS views, SUM(d.clicks) AS clicks
          FROM resource_daily_stats d JOIN resources r ON r.id=d.resource_id JOIN categories c ON c.id=r.category_id
          WHERE d.day >= CURRENT_DATE - ($1::int - 1) GROUP BY r.id, c.name ORDER BY clicks DESC, views DESC LIMIT 10`, [days]),
    many(`SELECT c.name, c.color, COALESCE(SUM(d.views),0) AS views, COALESCE(SUM(d.clicks),0) AS clicks,
            (SELECT COUNT(*) FROM resources x WHERE x.category_id=c.id) AS resources
          FROM categories c LEFT JOIN resources r ON r.category_id=c.id
          LEFT JOIN resource_daily_stats d ON d.resource_id=r.id AND d.day >= CURRENT_DATE - ($1::int - 1)
          GROUP BY c.id ORDER BY c.display_order`, [days]),
    many(`SELECT pricing AS name, COUNT(*) AS value FROM resources GROUP BY pricing ORDER BY value DESC`),
    many(`SELECT p AS name, COUNT(*) AS value FROM resources, unnest(platforms) AS p GROUP BY p ORDER BY value DESC`),
    many(`SELECT to_char(g.day, 'YYYY-MM-DD') AS day, COUNT(u.id) AS signups
          FROM generate_series(CURRENT_DATE - ($1::int - 1), CURRENT_DATE, interval '1 day') AS g(day)
          LEFT JOIN users u ON u.created_at::date = g.day::date GROUP BY g.day ORDER BY g.day`, [days]),
    many(`SELECT query, COUNT(*) AS searches, ROUND(AVG(results_count)) AS avg_results FROM search_logs
          WHERE created_at >= now() - ($1::int || ' days')::interval GROUP BY query ORDER BY searches DESC LIMIT 10`, [days]),
    many(`SELECT query, COUNT(*) AS searches FROM search_logs WHERE results_count = 0
          AND created_at >= now() - ($1::int || ' days')::interval GROUP BY query ORDER BY searches DESC LIMIT 10`, [days]),
    many(`SELECT link_type AS name, COUNT(*) AS value FROM click_events
          WHERE created_at >= now() - ($1::int || ' days')::interval GROUP BY link_type`, [days]),
  ]);
  res.json({ days, daily, topResources, byCategory, pricing, platforms, signups, topSearches, zeroSearches, linkTypes });
}));

/* ── Uploads ────────────────────────────────────────── */
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 3 * 1024 * 1024, files: 1 },
  fileFilter: (_req, file, cb) => {
    const ok = ['image/png', 'image/jpeg', 'image/webp', 'image/gif'].includes(file.mimetype);
    cb(ok ? null : new HttpError(400, 'Only PNG, JPG, WEBP or GIF images are allowed.'), ok);
  },
});
r.post('/upload', upload.single('file'), asyncH(async (req, res) => {
  if (!req.file) throw new HttpError(400, 'No file received');
  // Verify magic bytes, not only the declared mime type
  const b = req.file.buffer;
  const sig = b.subarray(0, 12).toString('hex');
  const valid = sig.startsWith('89504e47') || sig.startsWith('ffd8ff') || sig.startsWith('47494638')
    || (sig.startsWith('52494646') && b.subarray(8, 12).toString() === 'WEBP');
  if (!valid) throw new HttpError(400, 'That file does not look like a valid image.');
  const url = await saveImage(req.file);
  await logActivity(req, 'upload', 'media', null, `Uploaded image ${url.split('/').pop()}`);
  res.status(201).json({ url });
}));

/* ── Bulk link verification ─────────────────────────────
   Serverless-friendly: each call checks one small batch (≈10 s) and reports what is left.
   The dashboard keeps calling until `remaining` is 0. */
const STALE = "last_verified_at IS NULL OR last_verified_at < now() - interval '7 days' OR link_status='broken'";
r.post('/verify-links', requireRole('admin'), asyncH(async (req, res) => {
  const startedAt = req.body?.startedAt ? new Date(req.body.startedAt) : new Date();
  if (Number.isNaN(startedAt.getTime())) throw new HttpError(400, 'Invalid startedAt');
  // "Stale" rows not yet touched in this run (rows verified after startedAt are done).
  const where = `(${STALE}) AND (last_verified_at IS NULL OR last_verified_at < $1)`;
  const rows = await many(`SELECT id, name, website_url, download_url FROM resources WHERE ${where}
    ORDER BY last_verified_at NULLS FIRST, id LIMIT 12`, [startedAt]);
  if (!req.body?.startedAt) await logActivity(req, 'verify', 'resource', null, 'Started link verification');
  let broken = 0;
  await Promise.all(rows.map(async (row) => {
    const result = await verifyResourceLinks(row);
    if (result.link_status === 'broken') broken += 1;
    await query(`UPDATE resources SET link_status=$2, link_status_detail=$3, last_verified_at=now() WHERE id=$1`,
      [row.id, result.link_status, result.link_status_detail]).catch(() => {});
  }));
  const left = await one(`SELECT COUNT(*) AS n FROM resources WHERE ${where}`, [startedAt]);
  res.json({ startedAt: startedAt.toISOString(), checked: rows.length, broken, remaining: left.n });
}));

/* ── Users ──────────────────────────────────────────── */
r.get('/users', requireRole('admin'), asyncH(async (req, res) => {
  const q = String(req.query.q || '').slice(0, 80);
  const role = ['user', 'editor', 'admin', 'superadmin'].includes(req.query.role) ? req.query.role : null;
  const page = Math.max(Number(req.query.page) || 1, 1);
  const rows = await many(`SELECT u.id, u.name, u.email, u.role, u.avatar_url, u.is_active, u.created_at, u.last_login_at,
      (SELECT COUNT(*) FROM favorites f WHERE f.user_id=u.id) AS favorites,
      COUNT(*) OVER() AS total_count
    FROM users u WHERE ($1 = '' OR u.name ILIKE '%'||$1||'%' OR u.email ILIKE '%'||$1||'%') AND ($2::text IS NULL OR u.role=$2)
    ORDER BY u.created_at DESC LIMIT 20 OFFSET $3`, [q, role, (page - 1) * 20]);
  const total = rows[0]?.total_count || 0;
  res.json({ items: rows.map(({ total_count, ...u }) => u), total, page, pages: Math.max(1, Math.ceil(total / 20)) });
}));

r.patch('/users/:id', requireRole('admin'), validate(z.object({
  role: z.enum(['user', 'editor', 'admin', 'superadmin']).optional(),
  is_active: z.boolean().optional(),
})), asyncH(async (req, res) => {
  const target = await one('SELECT id, name, role FROM users WHERE id=$1', [req.params.id]);
  if (!target) throw new HttpError(404, 'User not found');
  if (target.id === req.user.id) throw new HttpError(400, 'You cannot change your own role or status.');
  const me = ROLE_RANK[req.user.role];
  if (ROLE_RANK[target.role] >= me && req.user.role !== 'superadmin') throw new HttpError(403, 'You cannot modify a user with equal or higher privileges.');
  if (req.body.role && ROLE_RANK[req.body.role] >= me && req.user.role !== 'superadmin') throw new HttpError(403, 'Only a super admin can grant that role.');
  const u = await one(`UPDATE users SET role=COALESCE($2, role), is_active=COALESCE($3, is_active) WHERE id=$1
    RETURNING id, name, email, role, is_active`, [target.id, req.body.role ?? null, req.body.is_active ?? null]);
  await logActivity(req, 'update', 'user', u.id, `Updated ${u.email}: ${JSON.stringify(req.body)}`);
  res.json(u);
}));

r.delete('/users/:id', requireRole('admin'), asyncH(async (req, res) => {
  const target = await one('SELECT id, email, role FROM users WHERE id=$1', [req.params.id]);
  if (!target) throw new HttpError(404, 'User not found');
  if (target.id === req.user.id) throw new HttpError(400, 'You cannot delete your own account here.');
  if (ROLE_RANK[target.role] >= ROLE_RANK[req.user.role] && req.user.role !== 'superadmin') throw new HttpError(403, 'Insufficient privileges.');
  await query('DELETE FROM users WHERE id=$1', [target.id]);
  await logActivity(req, 'delete', 'user', target.id, `Deleted user ${target.email}`);
  res.json({ ok: true });
}));

/* ── Settings ───────────────────────────────────────── */
r.get('/settings', asyncH(async (_req, res) => res.json(await getSettings())));
r.put('/settings/:key', requireRole('admin'), asyncH(async (req, res) => {
  const { key } = req.params;
  if (!Object.keys(DEFAULT_SETTINGS).includes(key)) throw new HttpError(400, 'Unknown settings group');
  const value = req.body;
  if (typeof value !== 'object' || !value || Array.isArray(value)) throw new HttpError(400, 'Settings must be an object');
  if (JSON.stringify(value).length > 20_000) throw new HttpError(413, 'Settings payload too large');
  const clean = JSON.parse(JSON.stringify(value), (_k, v) => (typeof v === 'string' ? cleanText(v).slice(0, 1000) : v));
  if (key === 'gameStores') {
    const stores = Array.isArray(clean.stores) ? clean.stores : [];
    if (stores.length > 30) throw new HttpError(400, 'Up to 30 stores');
    stores.forEach((s, i) => {
      if (!s || !/^[a-z0-9-]{2,20}$/.test(s.id) || !s.name || !['official', 'reseller'].includes(s.type) || !/^https:\/\/[^\s]+\{q\}/.test(s.url || '')) {
        throw new HttpError(400, `Store #${i + 1}: needs an id (a-z, 0-9, -), a name, a type and an https URL containing {q}.`);
      }
    });
    clean.stores = stores.map(({ id, name, type, url }) => ({ id, name, type, url }));
  }
  const saved = await saveSetting(key, clean);
  await logActivity(req, 'update', 'settings', null, `Updated ${key} settings`);
  res.json(saved);
}));

/* ── Activity logs ──────────────────────────────────── */
r.get('/activity', asyncH(async (req, res) => {
  const page = Math.max(Number(req.query.page) || 1, 1);
  const entity = String(req.query.entity || '');
  const rows = await many(`SELECT a.*, u.name AS user_name, u.email AS user_email, COUNT(*) OVER() AS total_count
    FROM activity_logs a LEFT JOIN users u ON u.id=a.user_id WHERE ($1 = '' OR a.entity = $1)
    ORDER BY a.created_at DESC LIMIT 30 OFFSET $2`, [entity, (page - 1) * 30]);
  const total = rows[0]?.total_count || 0;
  res.json({ items: rows.map(({ total_count, ...x }) => x), total, page, pages: Math.max(1, Math.ceil(total / 30)) });
}));

/* ── Moderation inbox: reports, submissions, messages, newsletter ── */
r.get('/reports', asyncH(async (req, res) => {
  const status = ['open', 'resolved', 'dismissed'].includes(req.query.status) ? req.query.status : 'open';
  res.json(await many(`SELECT rp.*, r.name AS resource_name, r.slug AS resource_slug, r.website_url, r.download_url, u.name AS user_name
    FROM reports rp JOIN resources r ON r.id=rp.resource_id LEFT JOIN users u ON u.id=rp.user_id
    WHERE rp.status=$1 ORDER BY rp.created_at DESC LIMIT 200`, [status]));
}));
r.patch('/reports/:id', validate(z.object({ status: z.enum(['open', 'resolved', 'dismissed']) })), asyncH(async (req, res) => {
  const row = await one('UPDATE reports SET status=$2 WHERE id=$1 RETURNING *', [req.params.id, req.body.status]);
  if (!row) throw new HttpError(404, 'Report not found');
  await logActivity(req, 'update', 'report', row.id, `Marked report #${row.id} as ${row.status}`);
  res.json(row);
}));

r.get('/submissions', asyncH(async (req, res) => {
  const status = ['pending', 'approved', 'rejected'].includes(req.query.status) ? req.query.status : 'pending';
  res.json(await many(`SELECT sb.*, c.name AS category_name, u.name AS user_name FROM submissions sb
    LEFT JOIN categories c ON c.id=sb.category_id LEFT JOIN users u ON u.id=sb.user_id
    WHERE sb.status=$1 ORDER BY sb.created_at DESC LIMIT 200`, [status]));
}));
r.post('/submissions/:id/approve', validate(z.object({
  category_id: z.coerce.number().int().positive(),
  subcategory_id: z.coerce.number().int().positive().optional().nullable(),
  publish: z.boolean().default(false),
})), asyncH(async (req, res) => {
  const sb = await one(`SELECT * FROM submissions WHERE id=$1 AND status='pending'`, [req.params.id]);
  if (!sb) throw new HttpError(404, 'Pending submission not found');
  let slug = slugify(sb.name);
  if (await one('SELECT 1 FROM resources WHERE slug=$1', [slug])) slug = `${slug}-${sb.id}`;
  const resource = await one(`INSERT INTO resources (name, slug, short_description, category_id, subcategory_id, platforms, pricing,
      website_url, download_url, status, created_by) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) RETURNING id, name, slug, status`,
  [sb.name, slug, sb.description.slice(0, 300), req.body.category_id, req.body.subcategory_id || null, sb.platforms,
    sb.pricing || 'free', sb.website_url, sb.download_url, req.body.publish ? 'published' : 'draft', req.user.id]);
  await query(`UPDATE submissions SET status='approved', resource_id=$2 WHERE id=$1`, [sb.id, resource.id]);
  await logActivity(req, 'approve', 'submission', sb.id, `Approved submission “${sb.name}” → resource #${resource.id} (${resource.status})`);
  res.json({ ok: true, resource });
}));
r.post('/submissions/:id/reject', validate(z.object({ note: z.string().trim().max(500).optional() })), asyncH(async (req, res) => {
  const sb = await one(`UPDATE submissions SET status='rejected', admin_note=$2 WHERE id=$1 RETURNING id, name`, [req.params.id, cleanText(req.body.note) || null]);
  if (!sb) throw new HttpError(404, 'Submission not found');
  await logActivity(req, 'reject', 'submission', sb.id, `Rejected submission “${sb.name}”`);
  res.json({ ok: true });
}));

r.get('/messages', asyncH(async (req, res) => {
  const status = ['new', 'read', 'archived'].includes(req.query.status) ? req.query.status : null;
  res.json(await many(`SELECT * FROM contact_messages WHERE ($1::text IS NULL OR status=$1) ORDER BY created_at DESC LIMIT 200`, [status]));
}));
r.patch('/messages/:id', validate(z.object({ status: z.enum(['new', 'read', 'archived']) })), asyncH(async (req, res) => {
  res.json(await one('UPDATE contact_messages SET status=$2 WHERE id=$1 RETURNING *', [req.params.id, req.body.status]));
}));

r.get('/newsletter', asyncH(async (req, res) => {
  const rows = await many(`SELECT * FROM newsletter_subscribers ORDER BY created_at DESC LIMIT 5000`);
  if (req.query.format === 'csv') {
    res.type('text/csv').attachment('newsletter-subscribers.csv');
    return res.send(['email,status,subscribed_at', ...rows.map((s) => `${s.email},${s.status},${s.created_at.toISOString()}`)].join('\n'));
  }
  res.json(rows);
}));
r.delete('/newsletter/:id', requireRole('admin'), asyncH(async (req, res) => {
  const row = await one('DELETE FROM newsletter_subscribers WHERE id=$1 RETURNING email', [req.params.id]);
  if (row) await logActivity(req, 'delete', 'newsletter', Number(req.params.id), `Removed subscriber ${row.email}`);
  res.json({ ok: true });
}));

/* ── Featured collections ───────────────────────────── */
r.get('/collections', asyncH(async (_req, res) => {
  res.json(await many(`SELECT col.*, u.name AS owner_name, (SELECT COUNT(*) FROM collection_items WHERE collection_id=col.id) AS item_count
    FROM collections col LEFT JOIN users u ON u.id=col.user_id WHERE col.is_public ORDER BY col.is_featured DESC, col.updated_at DESC LIMIT 200`));
}));
r.patch('/collections/:id', validate(z.object({ is_featured: z.boolean() })), asyncH(async (req, res) => {
  const row = await one('UPDATE collections SET is_featured=$2 WHERE id=$1 AND is_public RETURNING id, name, is_featured', [req.params.id, req.body.is_featured]);
  if (!row) throw new HttpError(404, 'Public collection not found');
  await logActivity(req, 'update', 'collection', row.id, `${row.is_featured ? 'Featured' : 'Unfeatured'} collection “${row.name}”`);
  res.json(row);
}));

export default r;
