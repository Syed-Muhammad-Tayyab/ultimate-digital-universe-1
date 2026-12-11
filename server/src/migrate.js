import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { exec, close } from './db.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export async function migrate() {
  await exec(fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8'));
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  migrate()
    .then(() => { console.log('✔ Database schema is up to date'); return close(); })
    .catch((e) => { console.error('✖ Migration failed:', e.message); process.exit(1); });
}
