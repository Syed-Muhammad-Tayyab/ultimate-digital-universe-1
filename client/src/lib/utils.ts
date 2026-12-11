import { clsx, type ClassValue } from 'clsx';
import type { Platform, Pricing } from './types';

export const cn = (...v: ClassValue[]) => clsx(v);

export const PRICING_META: Record<Pricing, { label: string; cls: string; text: string }> = {
  free: { label: 'Free', cls: 'text-ok bg-ok/10 border-ok/20', text: 'text-ok' },
  'open-source': { label: 'Open Source', cls: 'text-ok bg-ok/10 border-ok/20', text: 'text-ok' },
  freemium: { label: 'Freemium', cls: 'text-accent bg-accent/10 border-accent/20', text: 'text-accent' },
  paid: { label: 'Paid', cls: 'text-warn bg-warn/10 border-warn/25', text: 'text-fg' },
};

export const PLATFORM_META: Record<Platform, { label: string; short: string }> = {
  windows: { label: 'Windows', short: 'Win' },
  macos: { label: 'macOS', short: 'Mac' },
  linux: { label: 'Linux', short: 'Linux' },
  android: { label: 'Android', short: 'Android' },
  ios: { label: 'iOS', short: 'iOS' },
  web: { label: 'Web', short: 'Web' },
};
export const PLATFORMS = Object.keys(PLATFORM_META) as Platform[];
export const PRICINGS = Object.keys(PRICING_META) as Pricing[];

export const compact = (n: number) => new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 }).format(n || 0);
export const number = (n: number) => new Intl.NumberFormat('en').format(n || 0);

export function hostOf(url?: string | null) {
  try { return new URL(url || '').hostname.replace(/^www\./, ''); } catch { return ''; }
}

/** Official site favicon, fetched at view time through Google's public favicon service. */
export function faviconFor(url: string, size = 128) {
  const host = hostOf(url);
  return host ? `https://www.google.com/s2/favicons?domain=${encodeURIComponent(host)}&sz=${size}` : '';
}

export function timeAgo(iso?: string | null) {
  if (!iso) return 'never';
  const diff = (Date.now() - new Date(iso).getTime()) / 1000;
  const units: [number, string][] = [[31536000, 'year'], [2592000, 'month'], [604800, 'week'], [86400, 'day'], [3600, 'hour'], [60, 'minute']];
  for (const [s, u] of units) {
    const v = Math.floor(diff / s);
    if (v >= 1) return `${v} ${u}${v > 1 ? 's' : ''} ago`;
  }
  return 'just now';
}

export const formatDate = (iso?: string | null) =>
  iso ? new Date(iso).toLocaleDateString('en', { year: 'numeric', month: 'short', day: 'numeric' }) : '—';

export const goUrl = (slug: string, to: 'website' | 'download' | 'docs' = 'website') => `/go/${slug}${to === 'website' ? '' : `?to=${to}`}`;
export const storeUrl = (slug: string, store: string) => `/go/${slug}?store=${encodeURIComponent(store)}`;

export function storage<T>(key: string, fallback: T) {
  return {
    get(): T { try { const v = localStorage.getItem(key); return v ? (JSON.parse(v) as T) : fallback; } catch { return fallback; } },
    set(v: T) { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* private mode */ } },
  };
}
