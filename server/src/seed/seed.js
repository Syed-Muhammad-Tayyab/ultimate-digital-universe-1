// Seeds categories, subcategories, resources, featured collections, settings and the first super admin.
// Idempotent: existing rows (matched by slug / email) are never overwritten, so admin edits are safe.
import bcrypt from 'bcryptjs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { createRequire } from 'node:module';
import { close, one, query } from '../db.js';
import { migrate } from '../migrate.js';
import { config } from '../config.js';
import { slugify } from '../utils/helpers.js';
import { CATEGORIES, FEATURED_COLLECTIONS, HERO_IMAGE } from './data.js';
import { saveSetting, getSettings } from '../services/settings.js';

const LOGOS = createRequire(import.meta.url)('./logos.json');

const PRICING = { O: 'open-source', F: 'free', M: 'freemium', P: 'paid' };
const PLATFORM = { w: 'windows', m: 'macos', l: 'linux', a: 'android', i: 'ios', b: 'web' };
const PLATFORM_LABEL = { windows: 'Windows', macos: 'macOS', linux: 'Linux', android: 'Android', ios: 'iOS', web: 'the web' };
const PRICE_SENTENCE = {
  'open-source': 'Its source code is openly available and it can be used free of charge.',
  free: 'It is free to use.',
  freemium: 'A free tier is available, with paid plans that unlock advanced features.',
  paid: 'It requires a paid licence or subscription — check the official website for current pricing.',
};

function listJoin(arr) {
  if (arr.length <= 1) return arr.join('');
  return `${arr.slice(0, -1).join(', ')} and ${arr[arr.length - 1]}`;
}

export function parseLine(line, catName) {
  const f = line.split('|').map((x) => x.trim());
  if (f.length !== 11) throw new Error(`[${catName}] expected 11 fields, got ${f.length}: ${line.slice(0, 60)}`);
  const [name, sub, price, plats, website, download, docs, flags, tags, short, also] = f;
  if (!PRICING[price]) throw new Error(`[${catName}] bad pricing "${price}" for ${name}`);
  if (!/^https:\/\//.test(website)) throw new Error(`[${catName}] website must be https for ${name}`);
  const platforms = [...plats].map((c) => PLATFORM[c]).filter(Boolean);
  const pricing = PRICING[price];
  return {
    name, sub, pricing, platforms, website, download: download || null, docs: docs || null,
    featured: flags.includes('f'), trending: flags.includes('t'), editors: flags.includes('e'),
    tags: tags.split(',').map((t) => t.trim()).filter(Boolean),
    short,
    also: also ? also.split(';').map((x) => x.split('>').map((y) => y.trim())) : [],
    overview: `${short} ${name} is listed ${sub === name ? '' : `under ${sub} `}in ${catName}${platforms.length ? ` and runs on ${listJoin(platforms.map((p) => PLATFORM_LABEL[p]))}` : ''}. ${PRICE_SENTENCE[pricing]}${download ? ' Downloads are linked straight to the official page — Ultimate Digital Universe never hosts installers.' : ''}`,
  };
}

export async function seed({ skipMigrate = false } = {}) {
  if (!skipMigrate) await migrate();

  // 1) Super admin
  if (!config.admin.password) {
    console.warn('⚠ ADMIN_PASSWORD not set — skipping admin account creation.');
  } else if (!(await one('SELECT 1 FROM users WHERE email=$1', [config.admin.email.toLowerCase()]))) {
    await query(`INSERT INTO users (name, email, password_hash, role) VALUES ($1,$2,$3,'superadmin')`,
      [config.admin.name, config.admin.email.toLowerCase(), await bcrypt.hash(config.admin.password, 12)]);
    console.log(`✔ Super admin created: ${config.admin.email}`);
  }
  const admin = await one(`SELECT id FROM users WHERE role='superadmin' ORDER BY id LIMIT 1`);

  // 2) Categories + subcategories
  const subIndex = new Map(); // "catSlug>Sub name" → sub id
  for (const [ci, c] of CATEGORIES.entries()) {
    const cat = await one(`INSERT INTO categories (name, slug, tagline, description, icon, color, image_url, image_credit, display_order,
        seo_title, seo_description)
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
      ON CONFLICT (slug) DO UPDATE SET slug = EXCLUDED.slug RETURNING id`,
    [c.name, c.slug, c.tagline, c.description, c.icon, c.color, c.image, c.credit, ci + 1,
      `${c.name} — Official Links & Downloads`, c.tagline]);
    c.id = cat.id;
    for (const [si, s] of c.subs.entries()) {
      const sub = await one(`INSERT INTO subcategories (category_id, name, slug, display_order) VALUES ($1,$2,$3,$4)
        ON CONFLICT (category_id, slug) DO UPDATE SET slug = EXCLUDED.slug RETURNING id`, [cat.id, s, slugify(s), si + 1]);
      subIndex.set(`${c.slug}>${s}`, sub.id);
    }
  }
  console.log(`✔ ${CATEGORIES.length} categories, ${subIndex.size} subcategories`);

  // 3) Resources
  let inserted = 0; let total = 0; let order = 0;
  const totalLines = CATEGORIES.reduce((n, c) => n + c.items.trim().split('\n').length, 0);
  for (const c of CATEGORIES) {
    const lines = c.items.trim().split('\n').filter(Boolean);
    for (const [i, line] of lines.entries()) {
      const r = parseLine(line, c.name);
      total += 1; order += 1;
      const subId = subIndex.get(`${c.slug}>${r.sub}`);
      if (!subId) throw new Error(`Unknown subcategory "${r.sub}" in ${c.name} (${r.name})`);
      const alsoIn = r.also.map(([cs, sn]) => {
        const id = subIndex.get(`${cs}>${sn}`);
        if (!id) throw new Error(`Unknown also-in "${cs}>${sn}" for ${r.name}`);
        return id;
      });
      const boost = Math.max(0, 60 - i * 3) + (r.featured ? 25 : 0) + (r.trending ? 15 : 0);
      const row = await one(`INSERT INTO resources (name, slug, short_description, overview, category_id, subcategory_id, also_in,
          platforms, pricing, website_url, download_url, docs_url, tags, is_featured, is_trending, is_editors_choice,
          popularity_boost, created_by, created_at, updated_at)
        VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,
          now() - ($19 || ' minutes')::interval, now() - ($19 || ' minutes')::interval)
        ON CONFLICT (slug) DO NOTHING RETURNING id`,
      [r.name, slugify(r.name), r.short, r.overview, c.id, subId, alsoIn, r.platforms, r.pricing, r.website,
        r.download, r.docs, r.tags, r.featured, r.trending, r.editors, boost, admin?.id || null, totalLines - order]);
      if (row) inserted += 1;
    }
  }
  console.log(`✔ Resources: ${inserted} inserted, ${total - inserted} already present (${total} in catalogue)`);

  // 4) Featured collections
  for (const fc of FEATURED_COLLECTIONS) {
    if (await one('SELECT 1 FROM collections WHERE name=$1 AND is_featured', [fc.name])) continue;
    const col = await one(`INSERT INTO collections (user_id, name, description, is_public, is_featured, cover_url)
      VALUES ($1,$2,$3,TRUE,TRUE,$4) RETURNING id`, [admin?.id || null, fc.name, fc.description, fc.cover]);
    for (const [pos, slug] of fc.items.entries()) {
      const res = await one('SELECT id FROM resources WHERE slug=$1', [slug]);
      if (!res) { console.warn(`  ⚠ collection item not found: ${slug}`); continue; }
      await query('INSERT INTO collection_items (collection_id, resource_id, position) VALUES ($1,$2,$3) ON CONFLICT DO NOTHING', [col.id, res.id, pos]);
    }
  }
  console.log(`✔ ${FEATURED_COLLECTIONS.length} featured collections`);

  // 5) Settings (only write the hero image if not configured yet)
  const s = await getSettings();
  if (!s.home.heroImage) await saveSetting('home', { ...s.home, heroImage: HERO_IMAGE.url, heroImageCredit: HERO_IMAGE.credit });
  console.log('✔ Settings ready');
  await applyBrandLogos();
  console.log(`✔ Brand logos applied (${Object.keys(LOGOS).length} official logos)`);
}

/** Applies the bundled brand logos + colours to resources that have no custom logo yet (cheap, runs on every start). */
export async function applyBrandLogos() {
  const slugs = Object.keys(LOGOS);
  await query(`UPDATE resources r SET logo_url = COALESCE(r.logo_url, v.logo), brand_color = COALESCE(r.brand_color, v.color)
    FROM unnest($1::text[], $2::text[], $3::text[]) AS v(slug, logo, color)
    WHERE r.slug = v.slug AND (r.logo_url IS NULL OR r.brand_color IS NULL)`,
  [slugs, slugs.map((k) => LOGOS[k].logo), slugs.map((k) => LOGOS[k].color)]);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  seed()
    .then(() => close())
    .catch(async (e) => { console.error('✖ Seed failed:', e.message); await close(); process.exit(1); });
}
