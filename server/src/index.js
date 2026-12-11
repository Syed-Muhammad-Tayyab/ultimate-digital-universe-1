// ─────────────────────────────────────────────────────────────
//  Ultimate Digital Universe — local API server (npm run dev / npm start)
//  Developed by Syed Muhammad Tayyab
// ─────────────────────────────────────────────────────────────
import { app } from './app.js';
import { config } from './config.js';
import { ready } from './bootstrap.js';
import { engine } from './db.js';

export { app };

if (process.env.NODE_ENV !== 'test') {
  ready()
    .then(() => app.listen(config.port, () => {
      console.log(`🚀 UDU API on http://localhost:${config.port}  (database: ${engine === 'pglite' ? 'embedded PGlite → server/.data' : 'PostgreSQL'})`);
      if (!config.isProd && !process.env.ADMIN_PASSWORD) console.log(`🔑 Dev admin: ${config.admin.email} / ${config.admin.password}`);
    }))
    .catch((e) => { console.error('Failed to start:', e); process.exit(1); });
}
