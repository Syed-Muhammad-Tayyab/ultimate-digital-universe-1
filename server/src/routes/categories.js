import { Router } from 'express';
import { z } from 'zod';
import { many, one, query, tx } from '../db.js';
import { asyncH, cleanText, HttpError, numericIdParam, slugify } from '../utils/helpers.js';
import { validate } from '../middleware/validate.js';
import { requireRole } from '../middleware/auth.js';
import { logActivity } from '../utils/activity.js';

const r = Router();
numericIdParam(r);

const COUNT_SQL = `(SELECT COUNT(*) FROM resources r WHERE r.status='published' AND (r.category_id = c.id
   OR r.also_in && ARRAY(SELECT id FROM subcategories WHERE category_id = c.id)))`;

/* ── Public ───────────────────────────────────────────── */
r.get('/', asyncH(async (req, res) => {
  const all = req.query.all === '1' && req.user && req.user.role !== 'user';
  const cats = await many(`
    SELECT c.*, ${COUNT_SQL} AS resource_count,
      (SELECT COALESCE(json_agg(json_build_object('id', s.id, 'name', s.name, 'slug', s.slug, 'is_visible', s.is_visible,
        'display_order', s.display_order) ORDER BY s.display_order, s.name), '[]')
       FROM subcategories s WHERE s.category_id = c.id ${all ? '' : 'AND s.is_visible'}) AS subcategories
    FROM categories c ${all ? '' : 'WHERE c.is_visible'}
    ORDER BY c.display_order, c.name`);
  res.json(cats);
}));

r.get('/:slug', asyncH(async (req, res) => {
  const cat = await one(`SELECT c.*, ${COUNT_SQL} AS resource_count FROM categories c WHERE c.slug = $1 AND c.is_visible`, [req.params.slug]);
  if (!cat) throw new HttpError(404, 'Category not found');
  cat.subcategories = await many(`
    SELECT s.id, s.name, s.slug, s.description, s.display_order,
      (SELECT COUNT(*) FROM resources r WHERE r.status='published' AND (r.subcategory_id = s.id OR s.id = ANY(r.also_in))) AS resource_count
    FROM subcategories s WHERE s.category_id = $1 AND s.is_visible ORDER BY s.display_order, s.name`, [cat.id]);
  res.json(cat);
}));

r.get('/:slug/:subSlug', asyncH(async (req, res) => {
  const sub = await one(`
    SELECT s.*, c.name AS category_name, c.slug AS category_slug, c.color AS category_color, c.icon AS category_icon,
      c.image_url AS category_image,
      (SELECT COUNT(*) FROM resources r WHERE r.status='published' AND (r.subcategory_id = s.id OR s.id = ANY(r.also_in))) AS resource_count
    FROM subcategories s JOIN categories c ON c.id = s.category_id
    WHERE c.slug = $1 AND s.slug = $2 AND s.is_visible AND c.is_visible`, [req.params.slug, req.params.subSlug]);
  if (!sub) throw new HttpError(404, 'Subcategory not found');
  sub.siblings = await many(
    'SELECT id, name, slug FROM subcategories WHERE category_id = $1 AND is_visible ORDER BY display_order, name',
    [sub.category_id],
  );
  res.json(sub);
}));

/* ── Admin ────────────────────────────────────────────── */
const hex = z.string().regex(/^#[0-9a-fA-F]{6}$/, 'Use a hex colour like #8b5cf6');
const imageUrl = z.string().trim().max(600)
  .refine((v) => !v || v.startsWith('/uploads/') || /^https:\/\//.test(v), 'Must be an https URL or an uploaded image')
  .optional().nullable();

const categorySchema = z.object({
  name: z.string().trim().min(2).max(80),
  slug: z.string().trim().max(90).optional().nullable(),
  tagline: z.string().trim().max(160).optional().nullable(),
  description: z.string().trim().max(2000).optional().nullable(),
  icon: z.string().trim().max(40).default('Sparkles'),
  color: hex.default('#8b5cf6'),
  image_url: imageUrl,
  image_credit: z.string().trim().max(160).optional().nullable(),
  is_visible: z.boolean().default(true),
  display_order: z.coerce.number().int().min(0).max(9999).default(0),
  seo_title: z.string().trim().max(160).optional().nullable(),
  seo_description: z.string().trim().max(300).optional().nullable(),
});

function catValues(b) {
  return [
    cleanText(b.name), slugify(b.slug || cleanText(b.name)), cleanText(b.tagline) || null, cleanText(b.description) || null,
    b.icon, b.color, b.image_url || null, cleanText(b.image_credit) || null, b.is_visible, b.display_order,
    cleanText(b.seo_title) || null, cleanText(b.seo_description) || null,
  ];
}

r.post('/', requireRole('editor'), validate(categorySchema), asyncH(async (req, res) => {
  const cat = await one(`INSERT INTO categories (name, slug, tagline, description, icon, color, image_url, image_credit,
      is_visible, display_order, seo_title, seo_description)
    VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12) RETURNING *`, catValues(req.body));
  await logActivity(req, 'create', 'category', cat.id, `Created category “${cat.name}”`);
  res.status(201).json(cat);
}));

r.put('/:id', requireRole('editor'), validate(categorySchema), asyncH(async (req, res) => {
  const cat = await one(`UPDATE categories SET name=$1, slug=$2, tagline=$3, description=$4, icon=$5, color=$6, image_url=$7,
      image_credit=$8, is_visible=$9, display_order=$10, seo_title=$11, seo_description=$12, updated_at=now()
    WHERE id=$13 RETURNING *`, [...catValues(req.body), req.params.id]);
  if (!cat) throw new HttpError(404, 'Category not found');
  await logActivity(req, 'update', 'category', cat.id, `Updated category “${cat.name}”`);
  res.json(cat);
}));

r.patch('/:id/visibility', requireRole('editor'), validate(z.object({ is_visible: z.boolean() })), asyncH(async (req, res) => {
  const cat = await one('UPDATE categories SET is_visible=$2, updated_at=now() WHERE id=$1 RETURNING id, name, is_visible', [req.params.id, req.body.is_visible]);
  if (!cat) throw new HttpError(404, 'Category not found');
  await logActivity(req, 'update', 'category', cat.id, `${cat.is_visible ? 'Showed' : 'Hid'} category “${cat.name}”`);
  res.json(cat);
}));

r.put('/order/bulk', requireRole('editor'), validate(z.object({ ids: z.array(z.number().int()).max(500) })), asyncH(async (req, res) => {
  await tx(async (c) => {
    for (const [i, id] of req.body.ids.entries()) await c.query('UPDATE categories SET display_order=$2 WHERE id=$1', [id, i + 1]);
  });
  await logActivity(req, 'reorder', 'category', null, 'Reordered categories');
  res.json({ ok: true });
}));

r.delete('/:id', requireRole('admin'), asyncH(async (req, res) => {
  const cat = await one('SELECT id, name, (SELECT COUNT(*) FROM resources WHERE category_id = $1) AS n FROM categories WHERE id = $1', [req.params.id]);
  if (!cat) throw new HttpError(404, 'Category not found');
  if (cat.n > 0) throw new HttpError(409, `Move or delete the ${cat.n} resource(s) in “${cat.name}” first.`);
  await query('DELETE FROM categories WHERE id=$1', [cat.id]);
  await logActivity(req, 'delete', 'category', cat.id, `Deleted category “${cat.name}”`);
  res.json({ ok: true });
}));

export default r;
