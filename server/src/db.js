// ─────────────────────────────────────────────────────────────
//  Database adapter — one API (query / one / many / tx / exec) over two engines:
//   • DATABASE_URL set  → real PostgreSQL (Neon, Vercel Postgres, Supabase, local) via `pg`
//   • DATABASE_URL unset → embedded PostgreSQL (PGlite, WebAssembly) — zero setup.
//     Locally it persists in server/.data/pglite; on Vercel it runs in memory (demo mode).
//  Developed by Syed Muhammad Tayyab
// ─────────────────────────────────────────────────────────────
import fs from 'node:fs';
import path from 'node:path';
import { config } from './config.js';

export const engine = config.databaseUrl ? 'postgres' : 'pglite';
let backend = null;

async function createBackend() {
  if (engine === 'postgres') {
    const { default: pg } = await import('pg');
    pg.types.setTypeParser(20, (v) => Number(v)); // BIGINT counts → numbers
    const pool = new pg.Pool({
      connectionString: config.databaseUrl,
      ssl: config.dbSsl ? { rejectUnauthorized: false } : undefined,
      max: config.onVercel ? 3 : 10,
      idleTimeoutMillis: 30_000,
    });
    pool.on('error', (err) => console.error('[db] idle client error', err.message));
    return {
      query: (text, params) => pool.query(text, params),
      exec: (sql) => pool.query(sql),
      async tx(fn) {
        const client = await pool.connect();
        try {
          await client.query('BEGIN');
          const result = await fn(client);
          await client.query('COMMIT');
          return result;
        } catch (e) { await client.query('ROLLBACK'); throw e; } finally { client.release(); }
      },
      end: () => pool.end(),
    };
  }

  const { PGlite, types } = await import('@electric-sql/pglite');
  const { pg_trgm } = await import('@electric-sql/pglite/contrib/pg_trgm');
  const dataDir = config.pgliteDir === 'memory' ? 'memory://' : config.pgliteDir;
  if (dataDir !== 'memory://') fs.mkdirSync(path.dirname(dataDir), { recursive: true });
  const db = await PGlite.create(dataDir, { extensions: { pg_trgm }, parsers: { [types.INT8]: (v) => Number(v) } });
  const wrap = (r) => ({ rows: r.rows, rowCount: r.affectedRows ?? r.rows.length });
  return {
    query: async (text, params) => wrap(await db.query(text, params)),
    exec: (sql) => db.exec(sql),
    tx: (fn) => db.transaction((t) => fn({ query: async (text, params) => wrap(await t.query(text, params)) })),
    end: () => db.close(),
  };
}

let pending = null;
export function getDb() {
  if (backend) return Promise.resolve(backend);
  pending ??= createBackend().then((b) => { backend = b; return b; });
  return pending;
}

export const query = async (text, params) => (await getDb()).query(text, params);
export const exec = async (sql) => (await getDb()).exec(sql);
export const tx = async (fn) => (await getDb()).tx(fn);
export async function one(text, params) { return (await query(text, params)).rows[0] || null; }
export async function many(text, params) { return (await query(text, params)).rows; }
export async function close() { if (backend) { const b = backend; backend = null; pending = null; await b.end(); } }

// Backwards-compatible handle used by scripts and tests.
export const pool = { query, end: close };
