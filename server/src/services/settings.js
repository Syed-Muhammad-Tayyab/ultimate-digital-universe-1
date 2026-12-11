import { many, query } from '../db.js';

export const DEFAULT_SETTINGS = {
  site: {
    name: 'Ultimate Digital Universe',
    shortName: 'UDU',
    tagline: 'Everything Digital. One Universe.',
    description: 'A curated, verified directory of software, games, AI platforms, developer tools and digital services — with direct links to official sources only.',
    contactEmail: 'hello@example.com',
    developer: 'Syed Muhammad Tayyab',
    socials: {
      github: 'https://github.com/Syed-Muhammad-Tayyab',
      linkedin: '',
      instagram: '',
      x: '',
      youtube: '',
    },
  },
  seo: {
    titleTemplate: '%s · Ultimate Digital Universe',
    defaultTitle: 'Ultimate Digital Universe — Software, Games, AI & Tools Directory',
    description: 'Discover verified official links to the best software, games, AI tools, developer resources and online services — organised into 20+ categories.',
    keywords: 'software directory, ai tools, games, cybersecurity tools, developer tools, official download links',
    ogImage: '',
  },
  home: {
    heroBadge: 'Now indexing the digital universe',
    heroTitle: 'Everything Digital. One Universe.',
    heroSubtitle: 'Software, games, AI platforms and developer tools — organised, verified and one click from their official source.',
    sections: {
      featured: true, trending: true, games: true, ai: true, recent: true, downloads: true,
      categories: true, editorsChoice: true, openSource: true, collections: true, why: true, stats: true, newsletter: true,
    },
  },
  // Theme = mode (light | dark) × accent (12 gradients). Default: light + orange.
  theme: { defaultMode: 'light', defaultAccent: 'orange' },
  // Game Setups: stores searched for each game. type 'official' = platform/publisher stores, 'reseller' = authorised third-party sellers.
  gameStores: { stores: [
    { id: 'steam', name: 'Steam', type: 'official', url: 'https://store.steampowered.com/search/?term={q}' },
    { id: 'epic', name: 'Epic Games Store', type: 'official', url: 'https://store.epicgames.com/en-US/browse?q={q}' },
    { id: 'xbox', name: 'Microsoft Store / Xbox', type: 'official', url: 'https://www.xbox.com/en-US/search/results/games?q={q}' },
    { id: 'playstation', name: 'PlayStation Store', type: 'official', url: 'https://store.playstation.com/en-us/search/{q}' },
    { id: 'gog', name: 'GOG.com', type: 'reseller', url: 'https://www.gog.com/en/games?query={q}' },
    { id: 'humble', name: 'Humble Store', type: 'reseller', url: 'https://www.humblebundle.com/store/search?search={q}' },
    { id: 'fanatical', name: 'Fanatical', type: 'reseller', url: 'https://www.fanatical.com/en/search?search={q}' },
    { id: 'gmg', name: 'Green Man Gaming', type: 'reseller', url: 'https://www.greenmangaming.com/search/?query={q}' },
    { id: 'gamesplanet', name: 'Gamesplanet', type: 'reseller', url: 'https://us.gamesplanet.com/search?query={q}' },
  ] },
};

let cache = null;

export async function getSettings() {
  if (cache) return cache;
  const rows = await many('SELECT key, value FROM settings');
  const merged = structuredClone(DEFAULT_SETTINGS);
  for (const { key, value } of rows) merged[key] = deepMerge(merged[key] || {}, value);
  cache = merged;
  return merged;
}

export async function saveSetting(key, value) {
  await query(
    `INSERT INTO settings (key, value, updated_at) VALUES ($1, $2, now())
     ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = now()`,
    [key, value],
  );
  cache = null;
  return getSettings();
}

function deepMerge(base, extra) {
  if (typeof extra !== 'object' || extra === null || Array.isArray(extra)) return extra;
  const out = { ...base };
  for (const [k, v] of Object.entries(extra)) {
    out[k] = typeof v === 'object' && v && !Array.isArray(v) && typeof base?.[k] === 'object' ? deepMerge(base[k], v) : v;
  }
  return out;
}
