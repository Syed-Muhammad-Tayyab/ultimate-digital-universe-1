import { Router } from 'express';
import { z } from 'zod';
import { many, one, query } from '../db.js';
import {
  asyncH, cleanText, HttpError, isHttpUrl, numericIdParam, PLATFORMS, PRICING, slugify,
} from '../utils/helpers.js';
import { validate } from '../middleware/validate.js';
import { requireRole } from '../middleware/auth.js';
import { logActivity } from '../utils/activity.js';
import { findResources, getAlternatives, getResourceBySlug, recordDaily, RESOURCE_SELECT } from '../services/resources.js';
import { discover } from '../services/discover.js';
import { verifyResourceLinks } from '../services/linkCheck.js';

const r = Router();
numericIdParam(r);

const list = (v) => (v ? String(v).split(',').map((s) => s.trim()).filter(Boolean) : []);
const bool = (v) => v === '1' || v === 'true';

const listQuery = z.object({
  q: z.string().trim().max(120).optional(),
  category: z.string().max(90).optional(),
  subcategory: z.string().max(90).optional(),
  pricing: z.string().max(80).optional(),
  platform: z.string().max(80).optional(),
  sort: z.enum(['relevance', 'popular', 'recent', 'az', 'za', 'clicks', 'updated']).optional(),
  featured: z.string().optional(),
  trending: z.string().optional(),
  editors: z.string().optional(),
  download: z.string().optional(),
  ids: z.string().max(400).optional(),
  new: z.coerce.number().int().min(1).max(365).optional(),
  page: z.coerce.number().int().min(1).max(500).optional(),
  limit: z.coerce.number().int().min(1).max(60).optional(),
});

/* ── Public listing / search ─────────────────────────── */
r.get('/', validate(listQuery, 'query'), asyncH(async (req, res) => {
  const q = req.validQuery;
  const result = await findResources({
    q: q.q,
    category: q.category,
    subcategory: q.subcategory,
    pricing: list(q.pricing).filter((p) => PRICING.includes(p)),
    platforms: list(q.platform).filter((p) => PLATFORMS.includes(p)),
    sort: q.sort,
    featured: bool(q.featured),
    trending: bool(q.trending),
    editorsChoice: bool(q.editors),
    hasDownload: bool(q.download),
    ids: list(q.ids).map(Number).filter(Number.isInteger),
    sinceDays: q.new,
    page: q.page,
    limit: q.limit,
  });
  if (q.q && (q.page || 1) === 1) {
    query('INSERT INTO search_logs (query, results_count) VALUES ($1,$2)', [q.q.toLowerCase().slice(0, 160), result.total]).catch(() => {});
  }
  res.json(result);
}));

r.get('/suggest', asyncH(async (req, res) => {
  const q = String(req.query.q || '').trim().slice(0, 80);
  if (q.length < 1) return res.json({ resources: [], categories: [], subcategories: [] });
  const like = `%${q}%`;
  const [resources, categories, subcategories] = await Promise.all([
    many(`SELECT r.id, r.name, r.slug, r.short_description, r.website_url, r.logo_url, r.brand_color, r.pricing, c.name AS category_name, c.color AS category_color
          FROM resources r JOIN categories c ON c.id = r.category_id
          WHERE r.status='published' AND c.is_visible AND (r.name ILIKE $1 OR array_to_string(r.tags,' ') ILIKE $1 OR r.short_description ILIKE $1)
          ORDER BY CASE WHEN r.name ILIKE $2 THEN 0 ELSE 1 END, similarity(r.name, $3) DESC, (r.clicks*3 + r.views + r.popularity_boost*10) DESC
          LIMIT 6`, [like, `${q}%`, q]),
    many(`SELECT name, slug, icon, color FROM categories WHERE is_visible AND name ILIKE $1 ORDER BY display_order LIMIT 3`, [like]),
    many(`SELECT s.name, s.slug, c.slug AS category_slug, c.name AS category_name FROM subcategories s
          JOIN categories c ON c.id = s.category_id WHERE s.is_visible AND c.is_visible AND s.name ILIKE $1
          ORDER BY s.name LIMIT 4`, [like]),
  ]);
  res.json({ resources, categories, subcategories });
}));

r.get('/discover', asyncH(async (req, res) => {
  const q = String(req.query.q || '').trim();
  if (q.length < 2) throw new HttpError(400, 'Describe what you are looking for.');
  res.json(await discover(q));
}));

r.get('/compare', asyncH(async (req, res) => {
  const slugs = list(req.query.slugs).slice(0, 4);
  if (!slugs.length) return res.json([]);
  const { items } = await findResources({ slugs, limit: 4 });
  res.json(slugs.map((s) => items.find((i) => i.slug === s)).filter(Boolean));
}));

r.get('/batch', asyncH(async (req, res) => {
  const slugs = list(req.query.slugs).slice(0, 30);
  if (!slugs.length) return res.json([]);
  const { items } = await findResources({ slugs, limit: 30 });
  res.json(slugs.map((s) => items.find((i) => i.slug === s)).filter(Boolean));
}));

// Simple in-memory de-duplication of views (per IP + resource for 30 minutes)
const seen = new Map();
function firstViewWithin(key, ms = 30 * 60 * 1000) {
  const now = Date.now();
  if (seen.size > 50_000) seen.clear();
  const prev = seen.get(key);
  if (prev && now - prev < ms) return false;
  seen.set(key, now);
  return true;
}

r.get('/:slug', asyncH(async (req, res) => {
  const preview = req.user && req.user.role !== 'user' && req.query.preview === '1';
  const resource = await getResourceBySlug(req.params.slug, { includeDrafts: preview });
  if (!resource) throw new HttpError(404, 'Resource not found');
  if (resource.status === 'published' && firstViewWithin(`${req.ip}:${resource.id}`)) {
    await recordDaily(resource.id, 'view');
    resource.views += 1;
  }
  if (req.user) {
    await query(`INSERT INTO recently_viewed (user_id, resource_id) VALUES ($1,$2)
      ON CONFLICT (user_id, resource_id) DO UPDATE SET viewed_at = now()`, [req.user.id, resource.id]);
  }
  const [alternatives, alsoIn] = await Promise.all([
    getAlternatives(resource, 6),
    resource.also_in.length
      ? many(`SELECT s.name, s.slug, c.name AS category_name, c.slug AS category_slug FROM subcategories s
              JOIN categories c ON c.id = s.category_id WHERE s.id = ANY($1)`, [resource.also_in])
      : [],
  ]);
  const favorite = req.user
    ? !!(await one('SELECT 1 FROM favorites WHERE user_id=$1 AND resource_id=$2', [req.user.id, resource.id]))
    : false;
  res.json({ ...resource, alternatives, also_in_subcategories: alsoIn, is_favorite: favorite });
}));

/* ── Admin CRUD ─────────────────────────────────────── */
const url = z.string().trim().max(600).refine(isHttpUrl, 'Must be a valid http(s) URL');
const optUrl = z.union([url, z.literal(''), z.null()]).optional();
const image = z.string().trim().max(600)
  .refine((v) => v.startsWith('/uploads/') || v.startsWith('/logos/') || /^https:\/\//.test(v), 'Must be an https URL or an uploaded image');

const resourceSchema = z.object({
  name: z.string().trim().min(2).max(120),
  slug: z.string().trim().max(140).optional().nullable(),
  short_description: z.string().trim().min(10, 'Write at least 10 characters').max(300),
  overview: z.string().trim().max(8000).optional().nullable(),
  category_id: z.coerce.number().int().positive('Choose a category'),
  subcategory_id: z.coerce.number().int().positive().optional().nullable(),
  also_in: z.array(z.coerce.number().int().positive()).max(20).default([]),
  platforms: z.array(z.enum(PLATFORMS)).max(6).default([]),
  pricing: z.enum(PRICING),
  website_url: url,
  download_url: optUrl,
  docs_url: optUrl,
  logo_url: z.union([image, z.literal(''), z.null()]).optional(),
  brand_color: z.union([z.string().trim().regex(/^#[0-9a-fA-F]{6}$/, 'Use a hex colour like #557C94'), z.literal(''), z.null()]).optional(),
  screenshots: z.array(image).max(10).default([]),
  tags: z.array(z.string().trim().min(1).max(30)).max(15).default([]),
  is_featured: z.boolean().default(false),
  is_trending: z.boolean().default(false),
  is_editors_choice: z.boolean().default(false),
  status: z.enum(['published', 'draft']).default('published'),
  popularity_boost: z.coerce.number().int().min(0).max(1000).default(0),
});

async function assertSubInCategory(b) {
  if (!b.subcategory_id) return;
  const ok = await one('SELECT 1 FROM subcategories WHERE id=$1 AND category_id=$2', [b.subcategory_id, b.category_id]);
  if (!ok) throw new HttpError(400, 'That subcategory does not belong to the selected category.', { fields: { subcategory_id: 'Pick a subcategory of this category' } });
}

const resValues = (b) => [
  cleanText(b.name), slugify(b.slug || cleanText(b.name)), cleanText(b.short_description), cleanText(b.overview) || null,
  b.category_id, b.subcategory_id || null, b.also_in, b.platforms, b.pricing, b.website_url,
  b.download_url || null, b.docs_url || null, b.logo_url || null, b.screenshots, b.tags.map(cleanText),
  b.is_featured, b.is_trending, b.is_editors_choice, b.status, b.popularity_boost, b.brand_color || null,
];

r.get('/admin/list', requireRole('editor'), asyncH(async (req, res) => {
  const q = req.query;
  const result = await findResources({
    includeDrafts: true,
    status: ['published', 'draft'].includes(q.status) ? q.status : undefined,
    q: q.q ? String(q.q).slice(0, 120) : undefined,
    categoryId: q.category_id ? Number(q.category_id) : undefined,
    subcategoryId: q.subcategory_id ? Number(q.subcategory_id) : undefined,
    pricing: list(q.pricing).filter((p) => PRICING.includes(p)),
    featured: bool(q.featured), trending: bool(q.trending),
    linkStatus: ['ok', 'broken', 'unknown'].includes(q.link_status) ? q.link_status : undefined,
    sort: q.sort || 'updated',
    page: q.page, limit: q.limit || 20,
  });
  res.json(result);
}));

r.get('/admin/:id', requireRole('editor'), asyncH(async (req, res) => {
  const row = await one(`SELECT ${RESOURCE_SELECT} FROM resources r JOIN categories c ON c.id=r.category_id
    LEFT JOIN subcategories s ON s.id=r.subcategory_id WHERE r.id=$1`, [req.params.id]);
  if (!row) throw new HttpError(404, 'Resource not found');
  res.json(row);
}));

r.post('/', requireRole('editor'), validate(resourceSchema), asyncH(async (req, res) => {
  await assertSubInCategory(req.body);
  const row = await one(`INSERT INTO resources (name, slug, short_description, overview, category_id, subcategory_id, also_in,
      platforms, pricing, website_url, download_url, docs_url, logo_url, screenshots, tags, is_featured, is_trending,
      is_editors_choice, status, popularity_boost, brand_color, created_by)
    VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22) RETURNING *`,
  [...resValues(req.body), req.user.id]);
  await logActivity(req, 'create', 'resource', row.id, `Added resource “${row.name}”`);
  res.status(201).json(row);
}));

r.put('/:id', requireRole('editor'), validate(resourceSchema), asyncH(async (req, res) => {
  await assertSubInCategory(req.body);
  const before = await one('SELECT website_url, download_url FROM resources WHERE id=$1', [req.params.id]);
  if (!before) throw new HttpError(404, 'Resource not found');
  const linksChanged = before.website_url !== req.body.website_url || (before.download_url || null) !== (req.body.download_url || null);
  const row = await one(`UPDATE resources SET name=$1, slug=$2, short_description=$3, overview=$4, category_id=$5,
      subcategory_id=$6, also_in=$7, platforms=$8, pricing=$9, website_url=$10, download_url=$11, docs_url=$12,
      logo_url=$13, screenshots=$14, tags=$15, is_featured=$16, is_trending=$17, is_editors_choice=$18, status=$19,
      popularity_boost=$20, brand_color=$21, updated_at=now()
      ${linksChanged ? ", link_status='unknown', last_verified_at=NULL, link_status_detail=NULL" : ''}
    WHERE id=$22 RETURNING *`, [...resValues(req.body), req.params.id]);
  await logActivity(req, 'update', 'resource', row.id, `Updated resource “${row.name}”`);
  res.json(row);
}));

const FLAG_FIELDS = { is_featured: 'Featured', is_trending: 'Trending', is_editors_choice: "Editor's Choice" };
r.patch('/:id/flags', requireRole('editor'), validate(z.object({
  is_featured: z.boolean().optional(), is_trending: z.boolean().optional(), is_editors_choice: z.boolean().optional(),
  status: z.enum(['published', 'draft']).optional(),
})), asyncH(async (req, res) => {
  const sets = []; const params = [req.params.id];
  for (const [k, v] of Object.entries(req.body)) { params.push(v); sets.push(`${k} = $${params.length}`); }
  if (!sets.length) throw new HttpError(400, 'Nothing to update');
  const row = await one(`UPDATE resources SET ${sets.join(', ')}, updated_at=now() WHERE id=$1 RETURNING id, name, is_featured, is_trending, is_editors_choice, status`, params);
  if (!row) throw new HttpError(404, 'Resource not found');
  const summary = Object.entries(req.body).map(([k, v]) => (k === 'status' ? (v === 'published' ? 'Published' : 'Unpublished') : `${v ? 'Marked' : 'Unmarked'} ${FLAG_FIELDS[k]}`)).join(', ');
  await logActivity(req, 'update', 'resource', row.id, `${summary}: “${row.name}”`);
  res.json(row);
}));

r.post('/bulk', requireRole('editor'), validate(z.object({
  ids: z.array(z.number().int()).min(1).max(200),
  action: z.enum(['publish', 'unpublish', 'feature', 'unfeature', 'trend', 'untrend', 'delete']),
})), asyncH(async (req, res) => {
  const { ids, action } = req.body;
  if (action === 'delete' && req.user.role === 'editor') throw new HttpError(403, 'Only admins can bulk-delete.');
  const map = {
    publish: "status='published'", unpublish: "status='draft'", feature: 'is_featured=TRUE', unfeature: 'is_featured=FALSE',
    trend: 'is_trending=TRUE', untrend: 'is_trending=FALSE',
  };
  if (action === 'delete') await query('DELETE FROM resources WHERE id = ANY($1)', [ids]);
  else await query(`UPDATE resources SET ${map[action]}, updated_at=now() WHERE id = ANY($1)`, [ids]);
  await logActivity(req, action === 'delete' ? 'delete' : 'update', 'resource', null, `Bulk ${action} on ${ids.length} resource(s)`);
  res.json({ ok: true, count: ids.length });
}));

r.post('/:id/verify', requireRole('editor'), asyncH(async (req, res) => {
  const row = await one('SELECT id, name, website_url, download_url FROM resources WHERE id=$1', [req.params.id]);
  if (!row) throw new HttpError(404, 'Resource not found');
  const result = await verifyResourceLinks(row);
  const updated = await one(`UPDATE resources SET link_status=$2, link_status_detail=$3, last_verified_at=now()
    WHERE id=$1 RETURNING id, link_status, link_status_detail, last_verified_at`, [row.id, result.link_status, result.link_status_detail]);
  await logActivity(req, 'verify', 'resource', row.id, `Verified links for “${row.name}” → ${result.link_status}`);
  res.json(updated);
}));

r.delete('/:id', requireRole('admin'), asyncH(async (req, res) => {
  const row = await one('DELETE FROM resources WHERE id=$1 RETURNING id, name', [req.params.id]);
  if (!row) throw new HttpError(404, 'Resource not found');
  await logActivity(req, 'delete', 'resource', row.id, `Deleted resource “${row.name}”`);
  res.json({ ok: true });
}));

export default r;
