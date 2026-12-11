import { findResources, getAlternatives } from './resources.js';
import { one } from '../db.js';

const PLATFORM_WORDS = {
  windows: 'windows', win: 'windows', pc: 'windows', mac: 'macos', macos: 'macos', osx: 'macos', apple: 'macos',
  linux: 'linux', ubuntu: 'linux', debian: 'linux', android: 'android', ios: 'ios', iphone: 'ios', ipad: 'ios',
  web: 'web', browser: 'web', online: 'web',
};
const CATEGORY_WORDS = {
  hack: 'cybersecurity', hacking: 'cybersecurity', pentest: 'cybersecurity', security: 'cybersecurity', forensics: 'cybersecurity', osint: 'cybersecurity',
  game: 'gaming', games: 'gaming', gaming: 'gaming', emulator: 'gaming', launcher: 'gaming',
  ai: 'ai-tools-artificial-intelligence', chatbot: 'ai-tools-artificial-intelligence', gpt: 'ai-tools-artificial-intelligence', llm: 'ai-tools-artificial-intelligence',
  video: 'video-editing', record: 'video-editing', recording: 'video-editing',
  photo: 'photo-editing-graphic-design', image: 'photo-editing-graphic-design', design: 'photo-editing-graphic-design', logo: 'photo-editing-graphic-design',
  code: 'coding-programming-tools', coding: 'coding-programming-tools', ide: 'coding-programming-tools', compiler: 'coding-programming-tools',
  website: 'web-development', frontend: 'web-development', backend: 'web-development', hosting: 'web-development',
  network: 'networking-infrastructure', vpn: 'networking-infrastructure', firewall: 'networking-infrastructure',
  chat: 'communication-social-media', messaging: 'communication-social-media', meeting: 'communication-social-media',
  office: 'office-productivity', notes: 'office-productivity', pdf: 'office-productivity',
  cloud: 'cloud-computing-devops', devops: 'cloud-computing-devops', docker: 'cloud-computing-devops',
  database: 'databases-data-management', sql: 'databases-data-management',
  mobile: 'mobile-app-development', app: null,
  learn: 'education-learning', course: 'education-learning', courses: 'education-learning',
  zip: 'file-management-compression', backup: 'file-management-compression', recovery: 'file-management-compression',
  music: 'audio-music-production', audio: 'audio-music-production', podcast: 'audio-music-production',
  os: 'operating-systems-linux-distributions', distro: 'operating-systems-linux-distributions',
  utility: 'system-utilities-pc-software', optimize: 'system-utilities-pc-software', virtualization: 'system-utilities-pc-software',
};
const STOP = new Set(('a an the best good top free paid open source opensource for to of on in with and or i me my need want find '
  + 'tool tools app apps software program programs some any that which like similar alternative alternatives recommend '
  + 'please show give what is are can do does platform platforms use using way ways cheap great nice simple easy').split(' '));

/**
 * Rule-based natural-language discovery. Turns "free video editor for linux"
 * into structured filters and keyword terms. No external AI service required.
 */
export async function discover(text) {
  const raw = String(text || '').trim().slice(0, 160);
  const lower = raw.toLowerCase();
  const interpretation = { platforms: [], pricing: [], categories: [], terms: [], alternativeTo: null };

  const alt = lower.match(/alternatives? (?:to|for) ([\w .+#-]{2,40})/);
  if (alt) {
    const target = await one(
      `SELECT r.id, r.name, r.subcategory_id, r.category_id FROM resources r
       WHERE r.status='published' AND r.name ILIKE $1 ORDER BY length(r.name) LIMIT 1`,
      [`%${alt[1].trim()}%`],
    );
    if (target) {
      interpretation.alternativeTo = target.name;
      const items = await getAlternatives(target, 12);
      return { query: raw, interpretation, items, total: items.length };
    }
  }

  if (/open[ -]?source|foss/.test(lower)) interpretation.pricing.push('open-source');
  else if (/\bfree\b/.test(lower)) interpretation.pricing.push('free', 'open-source', 'freemium');
  if (/\b(paid|premium|pro)\b/.test(lower)) interpretation.pricing.push('paid');

  const words = lower.replace(/[^a-z0-9+#.\s-]/g, ' ').split(/\s+/).filter(Boolean);
  for (const w of words) {
    if (PLATFORM_WORDS[w] && !interpretation.platforms.includes(PLATFORM_WORDS[w])) interpretation.platforms.push(PLATFORM_WORDS[w]);
    else if (CATEGORY_WORDS[w] && !interpretation.categories.includes(CATEGORY_WORDS[w])) interpretation.categories.push(CATEGORY_WORDS[w]);
    if (!STOP.has(w) && !PLATFORM_WORDS[w] && w.length > 1) interpretation.terms.push(w.replace(/s$/, ''));
  }

  const base = { platforms: interpretation.platforms, pricing: interpretation.pricing, limit: 24 };
  // 1) category + keywords, 2) keywords only, 3) category only
  let result = await findResources({ ...base, categories: interpretation.categories, terms: interpretation.terms });
  if (!result.total && interpretation.terms.length) result = await findResources({ ...base, terms: interpretation.terms });
  if (!result.total && interpretation.categories.length) result = await findResources({ ...base, categories: interpretation.categories });
  return { query: raw, interpretation, items: result.items, total: result.total };
}
