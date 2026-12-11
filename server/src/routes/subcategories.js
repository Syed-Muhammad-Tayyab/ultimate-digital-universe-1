import { Router } from 'express';
import { z } from 'zod';
import { many, one, query, tx } from '../db.js';
import { asyncH, cleanText, HttpError, numericIdParam, slugify } from '../utils/helpers.js';
import { validate } from '../middleware/validate.js';
import { requireRole } from '../middleware/auth.js';
import { logActivity } from '../utils/activity.js';

const r = Router();
numericIdParam(r);

r.get('/', requireRole('editor'), asyncH(async (req, res) => {
  const params = [];
  let where = '';
  if (req.query.category_id) { params.push(Number(req.query.category_id)); where = 'WHERE s.category_id = $1'; }
  const rows = await many(`
    SELECT s.*, c.name AS category_name, c.color AS category_color,
      (SELECT COUNT(*) FROM resources r WHERE r.subcategory_id = s.id OR s.id = ANY(r.also_in)) AS resource_count
    FROM subcategories s JOIN categories c ON c.id = s.category_id ${where}
    ORDER BY c.display_order, s.display_order, s.name`, params);
  res.json(rows);
}));

const schema = z.object({
  category_id: z.coerce.number().int().positive('Choose a category'),
  name: z.string().trim().min(2).max(80),
  slug: z.string().trim().max(90).optional().nullable(),
  description: z.string().trim().max(1000).optional().nullable(),
  is_visible: z.boolean().default(true),
  display_order: z.coerce.number().int().min(0).max(9999).default(0),
});
const values = (b) => [b.category_id, cleanText(b.name), slugify(b.slug || cleanText(b.name)), cleanText(b.description) || null, b.is_visible, b.display_order];

r.post('/', requireRole('editor'), validate(schema), asyncH(async (req, res) => {
  const sub = await one(`INSERT INTO subcategories (category_id, name, slug, description, is_visible, display_order)
    VALUES ($1,$2,$3,$4,$5,$6) RETURNING *`, values(req.body));
  await logActivity(req, 'create', 'subcategory', sub.id, `Created subcategory “${sub.name}”`);
  res.status(201).json(sub);
}));

r.put('/:id', requireRole('editor'), validate(schema), asyncH(async (req, res) => {
  const sub = await one(`UPDATE subcategories SET category_id=$1, name=$2, slug=$3, description=$4, is_visible=$5,
    display_order=$6, updated_at=now() WHERE id=$7 RETURNING *`, [...values(req.body), req.params.id]);
  if (!sub) throw new HttpError(404, 'Subcategory not found');
  await logActivity(req, 'update', 'subcategory', sub.id, `Updated subcategory “${sub.name}”`);
  res.json(sub);
}));

r.put('/order/bulk', requireRole('editor'), validate(z.object({ ids: z.array(z.number().int()).max(1000) })), asyncH(async (req, res) => {
  await tx(async (c) => {
    for (const [i, id] of req.body.ids.entries()) await c.query('UPDATE subcategories SET display_order=$2 WHERE id=$1', [id, i + 1]);
  });
  res.json({ ok: true });
}));

r.delete('/:id', requireRole('editor'), asyncH(async (req, res) => {
  const sub = await one('SELECT id, name FROM subcategories WHERE id=$1', [req.params.id]);
  if (!sub) throw new HttpError(404, 'Subcategory not found');
  await query('UPDATE resources SET also_in = array_remove(also_in, $1)', [sub.id]);
  await query('DELETE FROM subcategories WHERE id=$1', [sub.id]); // resources keep their category; subcategory set to NULL
  await logActivity(req, 'delete', 'subcategory', sub.id, `Deleted subcategory “${sub.name}”`);
  res.json({ ok: true });
}));

export default r;
