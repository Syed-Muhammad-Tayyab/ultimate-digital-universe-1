// ─────────────────────────────────────────────────────────────
//  Generates client/public/logos/<resource-slug>.svg for every seeded resource.
//  Sources (in order):  1) Devicon "original" full-colour logos (MIT)
//                       2) Simple Icons, filled with the brand's official colour (CC0)
//  Anything without a logo falls back to the official site's favicon at runtime.
//  Re-run:  npm i -D devicon simple-icons --no-save && node scripts/build-logos.mjs
//  Developed by Syed Muhammad Tayyab
// ─────────────────────────────────────────────────────────────
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import * as si from 'simple-icons';
import { CATEGORIES } from '../server/src/seed/data.js';

const require = createRequire(import.meta.url);
const deviconDir = path.join(path.dirname(require.resolve('devicon/package.json')), 'icons');
const outDir = path.resolve('client/public/logos');
fs.mkdirSync(outDir, { recursive: true });

const slugify = (s) => String(s).normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/\+/g, ' plus ')
  .replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 120);
const norm = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, '');

// Exact product → Devicon folder (only where the logo is the product's own)
const DEVICON = {
  'Kali Linux': 'kalilinux', Ubuntu: 'ubuntu', 'Ubuntu Security': 'ubuntu', 'Linux Mint': 'linuxmint', Debian: 'debian', Fedora: 'fedora',
  'Arch Linux': 'archlinux', 'Rocky Linux': 'rockylinux', 'Windows 11': 'windows11', 'Windows Server': 'windows11', macOS: 'apple', Android: 'android',
  'Burp Suite': 'burpsuite', Ghidra: 'ghidra', PuTTY: 'putty', OPNsense: 'opnsense', pfSense: 'pfsense', WireGuard: 'wireguard',
  'Visual Studio Code': 'vscode', 'Visual Studio': 'visualstudio', 'IntelliJ IDEA': 'intellij', PyCharm: 'pycharm', Neovim: 'neovim', GCC: 'gcc',
  Git: 'git', GitHub: 'github', 'GitHub Desktop': 'github', GitLab: 'gitlab', 'GitLab CI/CD': 'gitlab', Postman: 'postman', Insomnia: 'insomnia',
  DBeaver: 'dbeaver', npm: 'npm', Homebrew: 'homebrew', React: 'react', 'Vue.js': 'vuejs', Angular: 'angular', Svelte: 'svelte', Express: 'express',
  Django: 'django', Laravel: 'laravel', 'Next.js': 'nextjs', Nuxt: 'nuxt', 'Tailwind CSS': 'tailwindcss', Bootstrap: 'bootstrap', 'shadcn/ui': 'shadcn',
  MUI: 'materialui', WordPress: 'wordpress', Webflow: 'webflow', Vercel: 'vercel', Netlify: 'netlify', Cloudflare: 'cloudflare', 'Cloudflare Pages': 'cloudflare',
  Playwright: 'playwright', Cypress: 'cypressio', Blender: 'blender', 'Adobe Photoshop': 'photoshop', 'Adobe Illustrator': 'illustrator',
  'Adobe Premiere Pro': 'premierepro', 'Adobe After Effects': 'aftereffects', GIMP: 'gimp', Inkscape: 'inkscape', Figma: 'figma', Canva: 'canva',
  Slack: 'slack', LinkedIn: 'linkedin', Notion: 'notion', 'Notion AI': 'notion', Trello: 'trello', Jira: 'jira', 'Amazon Web Services': 'amazonwebservices',
  'Microsoft Azure': 'azure', 'Google Cloud': 'googlecloud', Docker: 'docker', Kubernetes: 'kubernetes', Jenkins: 'jenkins', 'GitHub Actions': 'githubactions',
  Terraform: 'terraform', Ansible: 'ansible', CircleCI: 'circleci', Grafana: 'grafana', Prometheus: 'prometheus', Datadog: 'datadog', MySQL: 'mysql',
  PostgreSQL: 'postgresql', pgAdmin: 'postgresql', MongoDB: 'mongodb', 'MongoDB Compass': 'mongodb', SQLite: 'sqlite', Redis: 'redis', Firebase: 'firebase',
  Supabase: 'supabase', Metabase: 'metabase', 'Android Studio': 'androidstudio', Flutter: 'flutter', 'React Native': 'reactnative', Kotlin: 'kotlin',
  Swift: 'swift', Xcode: 'xcode', Expo: 'expo', BrowserStack: 'browserstack', 'Mozilla Firefox': 'firefox', 'Google Chrome': 'chrome', Opera: 'opera',
  Claude: 'claude', 'Claude Code': 'claudecode', Cursor: 'cursor', 'GitHub Copilot': 'githubcopilot', 'Hugging Face': 'huggingface', n8n: 'n8n',
  WolframAlpha: 'wolfram', 'Google Workspace': 'google',
};
// Exact product → Simple Icons slug where the resource name differs from the icon title
const SI_ALIAS = {
  'Parrot Security OS': 'parrotsecurity', 'Metasploit Framework': 'metasploit', 'Epic Games Store': 'epicgames', 'EA app': 'ea', 'EA SPORTS FC': 'ea',
  'Ubisoft Connect': 'ubisoft', Trackmania: 'ubisoft', 'Grand Theft Auto V': 'rockstargames', Gemini: 'googlegemini', 'Mozilla Firefox': 'firefoxbrowser',
  'Tor Browser': 'torbrowser', 'NVIDIA App': 'nvidia', 'MSI Afterburner': 'msi', 'Cloudflare 1.1.1.1': 'cloudflare', 'Logic Pro': 'apple', GarageBand: 'apple',
  X: 'x', Hashcat: 'hashcat',
};

const icons = Object.values(si).filter((x) => x && x.slug);
const byTitle = new Map(icons.map((i) => [norm(i.title), i]));
const bySlug = new Map(icons.map((i) => [i.slug, i]));
const readable = (hex) => { // very light brand colours become invisible on white tiles
  const n = parseInt(hex, 16); const lum = (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255;
  return lum > 0.85 ? '1F2937' : hex;
};

const manifest = {};
const stats = { devicon: 0, simpleicons: 0, none: [] };
for (const c of CATEGORIES) {
  for (const line of c.items.trim().split('\n')) {
    const name = line.split('|')[0].trim();
    const slug = slugify(name);
    const icon = bySlug.get(SI_ALIAS[name]) || byTitle.get(norm(name));
    const dv = DEVICON[name];
    let svg = null; let source = null;
    if (dv) {
      const dir = path.join(deviconDir, dv);
      const pick = ['original', 'plain', 'original-wordmark', 'plain-wordmark'].map((v) => path.join(dir, `${dv}-${v}.svg`)).find((f) => fs.existsSync(f));
      if (pick) { svg = fs.readFileSync(pick, 'utf8').replace(/\r\n/g, '\n'); source = 'devicon'; }
    }
    if (!svg && icon) {
      svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="#${readable(icon.hex)}" role="img" aria-label="${icon.title}"><path d="${icon.path}"/></svg>`;
      source = 'simpleicons';
    }
    if (!svg) { stats.none.push(name); continue; }
    fs.writeFileSync(path.join(outDir, `${slug}.svg`), svg);
    manifest[slug] = { logo: `/logos/${slug}.svg`, color: icon ? `#${readable(icon.hex)}` : null, source };
    stats[source] += 1;
  }
}
fs.writeFileSync(path.resolve('server/src/seed/logos.json'), `${JSON.stringify(manifest, null, 1)}\n`);
console.log(`✔ ${stats.devicon} Devicon + ${stats.simpleicons} Simple Icons logos written to client/public/logos`);
console.log(`  ${stats.none.length} resources use their official favicon instead:`, stats.none.join(', '));
