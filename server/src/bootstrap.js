// Prepares the database exactly once per process: migrate → seed when empty → apply bundled brand logos.
import { one, engine } from './db.js';
import { migrate } from './migrate.js';
import { seed, applyBrandLogos } from './seed/seed.js';

let readyPromise = null;
export function ready() {
  readyPromise ??= (async () => {
    const t = Date.now();
    await migrate();
    const hasData = await one('SELECT 1 FROM categories LIMIT 1');
    if (!hasData) {
      console.log(`[db] Empty ${engine} database — seeding the catalogue (first run only)…`);
      await seed({ skipMigrate: true });
    } else {
      await applyBrandLogos();
    }
    console.log(`[db] ${engine} ready in ${Date.now() - t} ms`);
  })().catch((e) => { readyPromise = null; throw e; });
  return readyPromise;
}
