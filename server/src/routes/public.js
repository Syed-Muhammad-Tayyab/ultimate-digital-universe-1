import { Router } from 'express';
import { many, one } from '../db.js';
import { asyncH } from '../utils/helpers.js';
import { findResources } from '../services/resources.js';
import { getSettings } from '../services/settings.js';

const r = Router();

r.get('/settings', asyncH(async (_req, res) => res.json(await getSettings())));

r.get('/stats', asyncH(async (_req, res) => {
  const s = await one(`SELECT
    (SELECT COUNT(*) FROM resources WHERE status='published') AS resources,
    (SELECT COUNT(*) FROM categories WHERE is_visible) AS categories,
    (SELECT COUNT(*) FROM subcategories WHERE is_visible) AS subcategories,
    (SELECT COALESCE(SUM(clicks),0) FROM resources) AS clicks,
    (SELECT COUNT(*) FROM resources WHERE status='published' AND pricing='open-source') AS open_source,
    (SELECT COUNT(*) FROM resources WHERE status='published' AND pricing IN ('free','open-source')) AS free,
    (SELECT COUNT(*) FROM users) AS users,
    (SELECT MAX(last_verified_at) FROM resources) AS last_verified_at`);
  res.json(s);
}));

/** Game Setups: every game (not launchers or emulators) plus the official and authorised third-party stores. */
const NOT_GAMES = ['gaming-launchers', 'game-emulators'];
r.get('/game-setups', asyncH(async (_req, res) => {
  const [games, s] = await Promise.all([
    many(`SELECT r.id, r.name, r.slug, r.short_description, r.website_url, r.download_url, r.logo_url, r.brand_color, r.pricing,
        r.platforms, r.is_trending, r.is_editors_choice, r.clicks, s.name AS genre, s.slug AS genre_slug, c.color AS category_color
      FROM resources r JOIN categories c ON c.id=r.category_id LEFT JOIN subcategories s ON s.id=r.subcategory_id
      WHERE c.slug='gaming-entertainment' AND r.status='published' AND (s.slug IS NULL OR s.slug <> ALL($1::text[]))
      ORDER BY (r.popularity_boost + r.clicks) DESC, r.name`, [NOT_GAMES]),
    getSettings(),
  ]);
  const stores = (s.gameStores?.stores || []).map(({ id, name, type, url }) => ({ id, name, type, host: new URL(url).hostname.replace(/^www\./, '') }));
  res.json({ games, stores });
}));

/** Everything the landing page needs in one round trip. */
r.get('/home', asyncH(async (_req, res) => {
  const editorsFirst = await findResources({ editorsChoice: true, limit: 6 });
  const [featured, trending, games, ai, recent, downloads, editors, openSource, security] = await Promise.all([
    findResources({ featured: true, limit: 8 }),
    findResources({ trending: true, limit: 8 }),
    findResources({ category: 'gaming-entertainment', limit: 8 }),
    findResources({ category: 'ai-tools-artificial-intelligence', limit: 8 }),
    findResources({ sort: 'recent', limit: 8 }),
    findResources({ hasDownload: true, limit: 8 }),
    Promise.resolve(editorsFirst),
    findResources({ pricing: ['open-source'], excludeIds: editorsFirst.items.map((r) => r.id), limit: 6 }),
    findResources({ category: 'cybersecurity-ethical-hacking', limit: 6 }),
  ]);
  const categories = await many(`
    SELECT c.id, c.name, c.slug, c.tagline, c.icon, c.color, c.image_url,
      (SELECT COUNT(*) FROM resources r WHERE r.status='published' AND (r.category_id = c.id
        OR r.also_in && ARRAY(SELECT id FROM subcategories WHERE category_id = c.id))) AS resource_count,
      (SELECT COUNT(*) FROM subcategories s WHERE s.category_id = c.id AND s.is_visible) AS subcategory_count
    FROM categories c WHERE c.is_visible ORDER BY c.display_order, c.name`);
  const collections = await many(`
    SELECT col.id, col.name, col.description, col.cover_url,
      (SELECT COUNT(*) FROM collection_items ci WHERE ci.collection_id = col.id) AS item_count,
      (SELECT COALESCE(json_agg(x ORDER BY x.position), '[]') FROM (
        SELECT r.name, r.slug, r.website_url, r.logo_url, r.brand_color, ci.position FROM collection_items ci
        JOIN resources r ON r.id = ci.resource_id WHERE ci.collection_id = col.id AND r.status='published'
        ORDER BY ci.position LIMIT 5) x) AS preview
    FROM collections col WHERE col.is_featured AND col.is_public ORDER BY col.created_at LIMIT 6`);
  res.json({
    featured: featured.items, trending: trending.items, games: games.items, ai: ai.items,
    recent: recent.items, downloads: downloads.items, editorsChoice: editors.items,
    openSource: openSource.items, security: security.items, categories, collections,
  });
}));

export default r;
