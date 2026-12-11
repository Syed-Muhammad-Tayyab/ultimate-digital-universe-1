// ─────────────────────────────────────────────────────────────
//  Ultimate Digital Universe — Express application (no listen; shared by local server + Vercel function)
//  Developed by Syed Muhammad Tayyab
// ─────────────────────────────────────────────────────────────
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import compression from 'compression';
import cookieParser from 'cookie-parser';
import morgan from 'morgan';
import { config } from './config.js';
import { one, many, engine } from './db.js';
import { ready } from './bootstrap.js';
import { attachUser } from './middleware/auth.js';
import { apiLimiter, originGuard } from './middleware/security.js';
import { errorHandler, notFound } from './middleware/errors.js';
import authRoutes from './routes/auth.js';
import publicRoutes from './routes/public.js';
import categoryRoutes from './routes/categories.js';
import subcategoryRoutes from './routes/subcategories.js';
import resourceRoutes from './routes/resources.js';
import meRoutes from './routes/me.js';
import communityRoutes from './routes/community.js';
import adminRoutes from './routes/admin.js';
import goRoutes from './routes/go.js';
import { getSettings } from './services/settings.js';

export const app = express();
app.set('trust proxy', 1);
app.disable('x-powered-by');

app.use(helmet({
  contentSecurityPolicy: {
    useDefaults: true,
    directives: {
      'default-src': ["'self'"],
      'script-src': ["'self'"],
      'style-src': ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
      'font-src': ["'self'", 'https://fonts.gstatic.com', 'data:'],
      'img-src': ["'self'", 'data:', 'blob:', 'https://images.unsplash.com', 'https://www.google.com', 'https://*.gstatic.com',
        'https://res.cloudinary.com', 'https://*.public.blob.vercel-storage.com'],
      'connect-src': ["'self'"],
      'worker-src': ["'self'", 'blob:'],
      'frame-ancestors': ["'none'"],
      'object-src': ["'none'"],
      'upgrade-insecure-requests': config.httpsOnly ? [] : null,
    },
  },
  crossOriginEmbedderPolicy: false,
  referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
}));
app.use(cors({ origin: config.clientUrls, credentials: true }));
app.use(compression());
app.use(express.json({ limit: '200kb' }));
app.use(cookieParser());
if (!config.isProd) app.use(morgan('dev'));
// Database is created, migrated and (if empty) seeded on first request — instant on warm instances.
app.use((req, _res, next) => { ready().then(() => next(), next); });
app.use(attachUser);

app.get('/api/health', async (_req, res) => {
  const db = await one('SELECT 1 AS ok').then(() => 'ok').catch(() => 'down');
  res.status(db === 'ok' ? 200 : 503).json({ status: db === 'ok' ? 'ok' : 'degraded', db, engine, demo: config.demoMode, time: new Date().toISOString() });
});

app.use('/api', apiLimiter, originGuard);
app.use('/api/auth', authRoutes);
app.use('/api/public', publicRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/subcategories', subcategoryRoutes);
app.use('/api/resources', resourceRoutes);
app.use('/api/me', meRoutes);
app.use('/api/community', communityRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api', notFound);
app.use('/go', goRoutes);

app.use('/uploads', express.static(config.uploadsDir, {
  maxAge: '30d',
  setHeaders: (res) => { res.set('X-Content-Type-Options', 'nosniff'); res.set('Content-Security-Policy', "default-src 'none'"); },
}));

/* ── SEO: sitemap & robots ──────────────────────────── */
app.get('/robots.txt', (_req, res) => {
  res.type('text/plain').send(`User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /go/\nSitemap: ${config.publicSiteUrl}/sitemap.xml\n`);
});
app.get('/sitemap.xml', async (_req, res, next) => {
  try {
    const base = config.publicSiteUrl.replace(/\/$/, '');
    const [cats, subs, resources] = await Promise.all([
      many('SELECT slug, updated_at FROM categories WHERE is_visible'),
      many('SELECT s.slug, c.slug AS cat, s.updated_at FROM subcategories s JOIN categories c ON c.id=s.category_id WHERE s.is_visible AND c.is_visible'),
      many(`SELECT slug, updated_at FROM resources WHERE status='published'`),
    ]);
    const urls = [
      ...['', '/explore', '/categories', '/gaming', '/ai-tools', '/cybersecurity', '/collections', '/about', '/contact'].map((p) => ({ loc: base + p })),
      ...cats.map((c) => ({ loc: `${base}/category/${c.slug}`, lastmod: c.updated_at })),
      ...subs.map((s) => ({ loc: `${base}/category/${s.cat}/${s.slug}`, lastmod: s.updated_at })),
      ...resources.map((r) => ({ loc: `${base}/resource/${r.slug}`, lastmod: r.updated_at })),
    ];
    res.type('application/xml').send(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
      .map((u) => `  <url><loc>${u.loc}</loc>${u.lastmod ? `<lastmod>${new Date(u.lastmod).toISOString()}</lastmod>` : ''}</url>`).join('\n')}\n</urlset>`);
  } catch (e) { next(e); }
});

/* ── Production: serve the built React app with per-page meta tags ── */
// Locally (npm start) the built client is served from client/dist. On Vercel static files come from the CDN and
// only /resource/* and /category/* are routed here, so the page template is fetched once from the CDN and cached.
const indexPath = path.join(config.clientDist, 'index.html');
const hasDist = fs.existsSync(indexPath);
let templateCache = hasDist ? fs.readFileSync(indexPath, 'utf8') : null;
async function getTemplate(req) {
  if (templateCache) return templateCache;
  const r = await fetch(`https://${req.get('host')}/index.html`, { headers: { 'x-udu-template': '1' } });
  if (!r.ok) throw new Error('template unavailable');
  templateCache = await r.text();
  return templateCache;
}
if (hasDist || config.onVercel) {
  const esc = (s = '') => String(s).replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
  if (hasDist) app.use(express.static(config.clientDist, { index: false, maxAge: '7d', setHeaders: (res, p) => { if (p.endsWith('sw.js')) res.set('Cache-Control', 'no-cache'); } }));
  app.get(/^\/(?!api|uploads|go\/).*/, async (req, res, next) => {
    let template;
    try { template = await getTemplate(req); } catch (e) { return next(e); }
    let title; let description; let image;
    try {
      const s = await getSettings();
      title = s.seo.defaultTitle; description = s.seo.description; image = s.seo.ogImage;
      const m = req.path.match(/^\/(resource|category)\/([a-z0-9-]+)/);
      if (m?.[1] === 'resource') {
        const r = await one(`SELECT r.name, r.short_description, c.image_url FROM resources r JOIN categories c ON c.id=r.category_id WHERE r.slug=$1 AND r.status='published'`, [m[2]]);
        if (r) { title = s.seo.titleTemplate.replace('%s', r.name); description = r.short_description; image = r.image_url || image; }
      } else if (m?.[1] === 'category') {
        const c = await one('SELECT name, seo_title, seo_description, tagline, image_url FROM categories WHERE slug=$1 AND is_visible', [m[2]]);
        if (c) { title = c.seo_title || s.seo.titleTemplate.replace('%s', c.name); description = c.seo_description || c.tagline || description; image = c.image_url || image; }
      }
    } catch { /* fall back to static tags */ }
    const base = config.publicSiteUrl.replace(/\/$/, '');
    image = image || '/images/udu-og.jpg';
    if (image.startsWith('/')) image = base + image;
    const url = `${base}${req.path}`;
    const meta = `<title>${esc(title)}</title>
    <meta name="description" content="${esc(description)}" />
    <link rel="canonical" href="${esc(url)}" />
    <meta property="og:title" content="${esc(title)}" />
    <meta property="og:description" content="${esc(description)}" />
    <meta property="og:url" content="${esc(url)}" />
    <meta property="og:type" content="website" />
    ${image ? `<meta property="og:image" content="${esc(image)}" />` : ''}
    <meta name="twitter:card" content="summary_large_image" />`;
    res.set('Cache-Control', 'no-cache').send(template.replace(/<title>[\s\S]*?<\/title>/, meta));
  });
}

app.use(errorHandler);
