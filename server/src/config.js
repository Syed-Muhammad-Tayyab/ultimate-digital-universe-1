// ─────────────────────────────────────────────────────────────
//  Ultimate Digital Universe — runtime configuration
//  Developed by Syed Muhammad Tayyab
// ─────────────────────────────────────────────────────────────
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
// .env is optional — read server/.env first, then a root .env (whichever exists).
dotenv.config({ path: path.resolve(__dirname, '..', '.env'), quiet: true });
dotenv.config({ path: path.resolve(__dirname, '..', '..', '.env'), quiet: true });

const isProd = process.env.NODE_ENV === 'production';
const onVercel = !!process.env.VERCEL;
// Without DATABASE_URL the app runs on embedded PGlite. On Vercel that database lives in memory, so it is a demo.
const demoMode = !process.env.DATABASE_URL && onVercel;
const vercelHost = process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL;

function required(name, devFallback) {
  const v = process.env[name];
  if (v) return v;
  if (isProd && !demoMode) throw new Error(`Missing required environment variable ${name} — add it in your hosting dashboard (Vercel → Project → Settings → Environment Variables).`);
  return devFallback;
}

export const config = {
  isProd,
  onVercel,
  demoMode,
  // HTTPS-only behaviours (Secure cookies, upgrade-insecure-requests). Set COOKIE_SECURE=false only for plain-http local testing.
  httpsOnly: isProd && process.env.COOKIE_SECURE !== 'false',
  port: Number(process.env.PORT || 5000),
  // Optional: PostgreSQL connection string (Neon / Vercel Postgres / Supabase / local). Unset → embedded PGlite.
  databaseUrl: process.env.DATABASE_URL || process.env.POSTGRES_URL || '',
  dbSsl: process.env.DB_SSL === 'true' || /sslmode=require|neon\.tech|supabase\.co|vercel-storage/.test(process.env.DATABASE_URL || process.env.POSTGRES_URL || ''),
  pgliteDir: process.env.PGLITE_DIR || (onVercel || process.env.NODE_ENV === 'test' ? 'memory' : path.resolve(__dirname, '..', '.data', 'pglite')),
  // In demo mode (no database on Vercel) data is per-instance, so a random secret is acceptable.
  jwtSecret: required('JWT_SECRET', demoMode ? crypto.randomBytes(32).toString('hex') : 'dev-only-secret-change-me-0123456789abcdef'),
  jwtExpiresDays: Number(process.env.JWT_EXPIRES_DAYS || 7),
  clientUrls: (process.env.CLIENT_URL || (vercelHost ? `https://${vercelHost}` : 'http://localhost:5173'))
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean),
  publicSiteUrl: process.env.PUBLIC_SITE_URL || (vercelHost ? `https://${vercelHost}` : 'http://localhost:5173'),
  uploadsDir: onVercel ? '/tmp/udu-uploads' : path.resolve(__dirname, '..', 'uploads'),
  blobToken: process.env.BLOB_READ_WRITE_TOKEN || '',
  clientDist: path.resolve(__dirname, '..', '..', 'client', 'dist'),
  cloudinaryUrl: process.env.CLOUDINARY_URL || '',
  admin: {
    name: process.env.ADMIN_NAME || 'Super Admin',
    email: process.env.ADMIN_EMAIL || 'admin@udu.local',
    password: process.env.ADMIN_PASSWORD || (isProd ? '' : 'ChangeMe!2026'),
  },
};

if (demoMode) {
  console.warn('[config] DEMO MODE: no DATABASE_URL on Vercel — using an in-memory database that resets on every cold start. Add DATABASE_URL (e.g. Neon) for real data.');
}
