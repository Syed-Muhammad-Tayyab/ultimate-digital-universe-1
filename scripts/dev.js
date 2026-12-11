// `npm run dev` — runs the API (http://localhost:5000) and the website (http://localhost:5173) together.
// No database or .env needed: the API starts an embedded PostgreSQL (PGlite) and seeds it on first run.
// Developed by Syed Muhammad Tayyab
import { spawn } from 'node:child_process';
import fs from 'node:fs';

if (!fs.existsSync('node_modules')) {
  console.error('\n  Run `npm install` first (one time), then `npm run dev`.\n');
  process.exit(1);
}

const isWin = process.platform === 'win32';
const run = (name, workspace, color) => {
  const p = spawn(isWin ? 'npm.cmd' : 'npm', ['run', 'dev', '-w', workspace], { shell: isWin, env: { ...process.env, FORCE_COLOR: '1' } });
  const tag = `\x1b[${color}m[${name}]\x1b[0m `;
  const pipe = (stream, out) => stream.on('data', (d) => d.toString().split('\n').filter((l) => l.trim()).forEach((l) => out.write(tag + l + '\n')));
  pipe(p.stdout, process.stdout); pipe(p.stderr, process.stderr);
  p.on('exit', (code) => { console.log(`${tag}stopped (code ${code})`); stop(code ?? 0); });
  return p;
};

console.log('\n  \x1b[1mUltimate Digital Universe\x1b[0m — Developed by Syed Muhammad Tayyab');
console.log('  Website  → \x1b[36mhttp://localhost:5173\x1b[0m   (admin: /admin)');
console.log('  API      → \x1b[35mhttp://localhost:5000\x1b[0m\n');
const procs = [run('api', 'server', 35), run('web', 'client', 36)];
let stopping = false;
function stop(code = 0) {
  if (stopping) return; stopping = true;
  procs.forEach((p) => { try { p.kill(); } catch { /* already gone */ } });
  process.exit(code);
}
process.on('SIGINT', () => stop(0)); process.on('SIGTERM', () => stop(0));
