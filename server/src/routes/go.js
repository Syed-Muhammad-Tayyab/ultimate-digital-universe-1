import { Router } from 'express';
import { one, query } from '../db.js';
import { asyncH, isHttpUrl } from '../utils/helpers.js';
import { recordDaily } from '../services/resources.js';
import { getSettings } from '../services/settings.js';

/**
 * Outbound link gateway: /go/:slug?to=website|download|docs  or  /go/:slug?store=<store id> (Game Setups)
 * Records a click, then redirects to the URL stored in the database — never to a
 * user-supplied URL, so it cannot be abused as an open redirect.
 */
const r = Router();

r.get('/:slug', asyncH(async (req, res) => {
  const to = ['download', 'docs'].includes(req.query.to) ? req.query.to : 'website';
  const row = await one(`SELECT id, website_url, download_url, docs_url FROM resources WHERE slug=$1 AND status='published'`, [req.params.slug]);
  if (!row) return res.redirect(302, '/404');
  let target = row[`${to}_url`] || row.website_url;
  let linkType = to;
  if (req.query.store) {
    // Store search link built from an admin-approved template — the user only picks which store, never the URL.
    const { gameStores } = await getSettings();
    const store = (gameStores?.stores || []).find((s) => s.id === String(req.query.store));
    if (!store || !/^https:\/\/[^\s]+\{q\}/.test(store.url)) return res.redirect(302, '/404');
    const name = (await one('SELECT name FROM resources WHERE id=$1', [row.id])).name;
    target = store.url.replace('{q}', encodeURIComponent(name));
    linkType = `store:${store.id}`.slice(0, 24);
  }
  if (!isHttpUrl(target)) return res.redirect(302, '/404');
  await Promise.all([
    recordDaily(row.id, 'click'),
    query('INSERT INTO click_events (resource_id, user_id, link_type) VALUES ($1,$2,$3)', [row.id, req.user?.id || null, linkType]),
  ]).catch((e) => console.error('[go] click log failed', e.message));
  res.set('Referrer-Policy', 'no-referrer-when-downgrade');
  res.redirect(302, target);
}));

export default r;
