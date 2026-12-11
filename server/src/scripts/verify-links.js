// Verifies every resource's official links and stores the result + "last verified" date.
// Usage: npm run verify-links            (only unverified / stale / broken)
//        npm run verify-links -- --all   (every resource)
import { many, query, pool } from '../db.js';
import { verifyResourceLinks } from '../services/linkCheck.js';

const all = process.argv.includes('--all');
const rows = await many(`SELECT id, name, website_url, download_url FROM resources
  ${all ? '' : "WHERE last_verified_at IS NULL OR last_verified_at < now() - interval '7 days' OR link_status='broken'"} ORDER BY id`);
console.log(`Verifying ${rows.length} resource(s)…`);
let broken = 0;
const queue = [...rows];
await Promise.all(Array.from({ length: 8 }, async () => {
  while (queue.length) {
    const r = queue.shift();
    const res = await verifyResourceLinks(r);
    await query('UPDATE resources SET link_status=$2, link_status_detail=$3, last_verified_at=now() WHERE id=$1', [r.id, res.link_status, res.link_status_detail]);
    if (res.link_status === 'broken') { broken += 1; console.log(`  ✖ ${r.name}: ${res.link_status_detail}`); }
  }
}));
console.log(`Done. ${rows.length - broken} ok, ${broken} broken.`);
await pool.end();
