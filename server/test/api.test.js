// Integration tests — run against an in-memory embedded database that is migrated and seeded automatically: `npm test`
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';

process.env.NODE_ENV = 'test';
const { app } = await import('../src/index.js');
const { pool } = await import('../src/db.js');
let server; let B;

before(async () => { server = app.listen(0); B = `http://127.0.0.1:${server.address().port}`; });
after(async () => { server.close(); await pool.end(); });

const json = (res) => res.json();

test('health endpoint reports database ok', async () => {
  const r = await fetch(`${B}/api/health`).then(json);
  assert.equal(r.db, 'ok');
});

test('directory lists 20+ categories with subcategories', async () => {
  const cats = await fetch(`${B}/api/categories`).then(json);
  assert.ok(cats.length >= 20);
  assert.ok(cats.every((c) => Array.isArray(c.subcategories)));
});

test('search, filters and pagination work', async () => {
  const r = await fetch(`${B}/api/resources?q=wireshark`).then(json);
  assert.equal(r.items[0].slug, 'wireshark');
  const f = await fetch(`${B}/api/resources?platform=linux&pricing=open-source&limit=5`).then(json);
  assert.ok(f.items.every((x) => x.pricing === 'open-source' && x.platforms.includes('linux')));
  assert.equal(f.items.length, 5);
});

test('smart discovery understands platform and alternatives', async () => {
  const d = await fetch(`${B}/api/resources/discover?q=free%20video%20editor%20for%20linux`).then(json);
  assert.deepEqual(d.interpretation.platforms, ['linux']);
  assert.ok(d.items.length > 0);
  const a = await fetch(`${B}/api/resources/discover?q=alternatives%20to%20photoshop`).then(json);
  assert.equal(a.interpretation.alternativeTo, 'Adobe Photoshop');
});

test('outbound gateway redirects only to stored official URLs', async () => {
  const r = await fetch(`${B}/go/kali-linux?to=download`, { redirect: 'manual' });
  assert.equal(r.status, 302);
  assert.equal(r.headers.get('location'), 'https://www.kali.org/get-kali/');
});

test('admin routes reject anonymous users', async () => {
  const r = await fetch(`${B}/api/admin/dashboard`);
  assert.equal(r.status, 401);
});

test('state-changing requests from foreign origins are blocked', async () => {
  const r = await fetch(`${B}/api/community/newsletter`, { method: 'POST', headers: { 'content-type': 'application/json', origin: 'https://evil.example' }, body: '{"email":"a@b.co"}' });
  assert.equal(r.status, 403);
});

test('validation rejects javascript: URLs in submissions', async () => {
  const r = await fetch(`${B}/api/community/submissions`, { method: 'POST', headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ name: 'X', website_url: 'javascript:alert(1)', description: 'A long enough description here' }) });
  assert.equal(r.status, 400);
  assert.ok((await r.json()).fields.website_url);
});

test('game setups lists games (not launchers) and store links redirect via approved templates', async () => {
  const r = await fetch(`${B}/api/public/game-setups`).then(json);
  assert.ok(r.games.length > 20);
  assert.ok(!r.games.some((g) => g.slug === 'steam' || g.slug === 'retroarch'));
  assert.ok(r.stores.some((s) => s.type === 'official') && r.stores.some((s) => s.type === 'reseller'));
  const res = await fetch(`${B}/go/minecraft?store=humble`, { redirect: 'manual' });
  assert.equal(res.status, 302);
  assert.equal(res.headers.get('location'), 'https://www.humblebundle.com/store/search?search=Minecraft');
  const bad = await fetch(`${B}/go/minecraft?store=evil`, { redirect: 'manual' });
  assert.equal(bad.headers.get('location'), '/404');
});

test('site theme defaults to light + orange', async () => {
  const s = await fetch(`${B}/api/public/settings`).then(json);
  assert.equal(s.theme.defaultMode, 'light');
  assert.equal(s.theme.defaultAccent, 'orange');
});
