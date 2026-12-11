import { Router } from 'express';
import { z } from 'zod';
import { many, one, query } from '../db.js';
import { asyncH, cleanText, HttpError, numericIdParam } from '../utils/helpers.js';
import { validate } from '../middleware/validate.js';
import { requireAuth } from '../middleware/auth.js';
import { RESOURCE_SELECT } from '../services/resources.js';

const r = Router();
numericIdParam(r);

const JOIN = `FROM resources r JOIN categories c ON c.id = r.category_id LEFT JOIN subcategories s ON s.id = r.subcategory_id`;

/* Public collection page (shareable) — must come before requireAuth */
r.get('/collections/public/:id', asyncH(async (req, res) => {
  const col = await one(`SELECT col.id, col.name, col.description, col.cover_url, col.is_featured, col.created_at, u.name AS owner_name
    FROM collections col LEFT JOIN users u ON u.id = col.user_id WHERE col.id=$1 AND col.is_public`, [req.params.id]);
  if (!col) throw new HttpError(404, 'Collection not found or private');
  col.items = await many(`SELECT ${RESOURCE_SELECT} FROM collection_items ci JOIN resources r ON r.id = ci.resource_id
    JOIN categories c ON c.id = r.category_id LEFT JOIN subcategories s ON s.id = r.subcategory_id
    WHERE ci.collection_id=$1 AND r.status='published' ORDER BY ci.position, ci.added_at`, [col.id]);
  res.json(col);
}));

r.get('/collections/featured', asyncH(async (_req, res) => {
  res.json(await many(`SELECT col.id, col.name, col.description, col.cover_url,
      (SELECT COUNT(*) FROM collection_items WHERE collection_id = col.id) AS item_count
    FROM collections col WHERE col.is_public AND col.is_featured ORDER BY col.created_at`));
}));

r.use(requireAuth);

/* Favorites */
r.get('/favorites', asyncH(async (req, res) => {
  res.json(await many(`SELECT ${RESOURCE_SELECT}, f.created_at AS favorited_at ${JOIN.replace('FROM resources r', 'FROM favorites f JOIN resources r ON r.id = f.resource_id')}
    WHERE f.user_id=$1 AND r.status='published' ORDER BY f.created_at DESC`, [req.user.id]));
}));
r.get('/favorites/ids', asyncH(async (req, res) => {
  const rows = await many('SELECT resource_id FROM favorites WHERE user_id=$1', [req.user.id]);
  res.json(rows.map((x) => x.resource_id));
}));
r.post('/favorites/:id', asyncH(async (req, res) => {
  await query('INSERT INTO favorites (user_id, resource_id) VALUES ($1,$2) ON CONFLICT DO NOTHING', [req.user.id, req.params.id]);
  res.json({ ok: true, favorite: true });
}));
r.delete('/favorites/:id', asyncH(async (req, res) => {
  await query('DELETE FROM favorites WHERE user_id=$1 AND resource_id=$2', [req.user.id, req.params.id]);
  res.json({ ok: true, favorite: false });
}));

/* Recently viewed */
r.get('/recent', asyncH(async (req, res) => {
  res.json(await many(`SELECT ${RESOURCE_SELECT}, rv.viewed_at ${JOIN.replace('FROM resources r', 'FROM recently_viewed rv JOIN resources r ON r.id = rv.resource_id')}
    WHERE rv.user_id=$1 AND r.status='published' ORDER BY rv.viewed_at DESC LIMIT 24`, [req.user.id]));
}));
r.delete('/recent', asyncH(async (req, res) => {
  await query('DELETE FROM recently_viewed WHERE user_id=$1', [req.user.id]);
  res.json({ ok: true });
}));

/* Collections */
const colSchema = z.object({
  name: z.string().trim().min(2).max(80),
  description: z.string().trim().max(300).optional().nullable(),
  is_public: z.boolean().default(false),
});

r.get('/collections', asyncH(async (req, res) => {
  res.json(await many(`SELECT col.*, (SELECT COUNT(*) FROM collection_items WHERE collection_id = col.id) AS item_count,
      (SELECT COALESCE(array_agg(resource_id), '{}') FROM collection_items WHERE collection_id = col.id) AS resource_ids
    FROM collections col WHERE col.user_id=$1 ORDER BY col.updated_at DESC`, [req.user.id]));
}));

async function ownCollection(req) {
  const col = await one('SELECT * FROM collections WHERE id=$1 AND user_id=$2', [req.params.id, req.user.id]);
  if (!col) throw new HttpError(404, 'Collection not found');
  return col;
}

r.get('/collections/:id', asyncH(async (req, res) => {
  const col = await ownCollection(req);
  col.items = await many(`SELECT ${RESOURCE_SELECT} FROM collection_items ci JOIN resources r ON r.id = ci.resource_id
    JOIN categories c ON c.id = r.category_id LEFT JOIN subcategories s ON s.id = r.subcategory_id
    WHERE ci.collection_id=$1 ORDER BY ci.position, ci.added_at`, [col.id]);
  res.json(col);
}));
r.post('/collections', validate(colSchema), asyncH(async (req, res) => {
  const count = await one('SELECT COUNT(*) AS n FROM collections WHERE user_id=$1', [req.user.id]);
  if (count.n >= 50) throw new HttpError(400, 'You can create up to 50 collections.');
  res.status(201).json(await one(`INSERT INTO collections (user_id, name, description, is_public) VALUES ($1,$2,$3,$4) RETURNING *`,
    [req.user.id, cleanText(req.body.name), cleanText(req.body.description) || null, req.body.is_public]));
}));
r.put('/collections/:id', validate(colSchema), asyncH(async (req, res) => {
  await ownCollection(req);
  res.json(await one(`UPDATE collections SET name=$2, description=$3, is_public=$4, updated_at=now() WHERE id=$1 RETURNING *`,
    [req.params.id, cleanText(req.body.name), cleanText(req.body.description) || null, req.body.is_public]));
}));
r.delete('/collections/:id', asyncH(async (req, res) => {
  await ownCollection(req);
  await query('DELETE FROM collections WHERE id=$1', [req.params.id]);
  res.json({ ok: true });
}));
r.post('/collections/:id/items', validate(z.object({ resource_id: z.number().int().positive() })), asyncH(async (req, res) => {
  await ownCollection(req);
  const n = await one('SELECT COUNT(*) AS n FROM collection_items WHERE collection_id=$1', [req.params.id]);
  if (n.n >= 200) throw new HttpError(400, 'A collection can hold up to 200 resources.');
  await query(`INSERT INTO collection_items (collection_id, resource_id, position) VALUES ($1,$2,$3) ON CONFLICT DO NOTHING`,
    [req.params.id, req.body.resource_id, n.n]);
  await query('UPDATE collections SET updated_at=now() WHERE id=$1', [req.params.id]);
  res.json({ ok: true });
}));
r.delete('/collections/:id/items/:resourceId', asyncH(async (req, res) => {
  await ownCollection(req);
  await query('DELETE FROM collection_items WHERE collection_id=$1 AND resource_id=$2', [req.params.id, Number(req.params.resourceId) || 0]);
  res.json({ ok: true });
}));

export default r;
