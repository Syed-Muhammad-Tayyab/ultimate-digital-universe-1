import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { useSettings } from '@/hooks/useSettings';

/**
 * Theme = mode (Light | Dark) × one of 12 gradient accents. Default: Light + Orange.
 * Applied as <html data-mode="…" data-accent="…"> — tokens live in index.css.
 * Developed by Syed Muhammad Tayyab
 */
export type Mode = 'light' | 'dark';
export type Accent = 'orange' | 'violet' | 'aurora' | 'ocean' | 'emerald' | 'rose' | 'crimson' | 'indigo' | 'sky' | 'lime' | 'gold' | 'teal';
export const MODES: { id: Mode; label: string }[] = [{ id: 'light', label: 'Light' }, { id: 'dark', label: 'Dark' }];
export const ACCENTS: { id: Accent; label: string; light: [string, string]; dark: [string, string] }[] = [
  { id: 'orange', label: 'Orange', light: ['rgb(234,88,12)', 'rgb(249,115,22)'], dark: ['rgb(251,146,60)', 'rgb(249,115,22)'] },
  { id: 'violet', label: 'Violet', light: ['rgb(124,58,237)', 'rgb(192,38,211)'], dark: ['rgb(167,139,250)', 'rgb(217,70,239)'] },
  { id: 'aurora', label: 'Aurora', light: ['rgb(147,51,234)', 'rgb(234,88,12)'], dark: ['rgb(192,132,252)', 'rgb(249,115,22)'] },
  { id: 'ocean', label: 'Ocean', light: ['rgb(37,99,235)', 'rgb(6,182,212)'], dark: ['rgb(96,165,250)', 'rgb(6,182,212)'] },
  { id: 'emerald', label: 'Emerald', light: ['rgb(5,150,105)', 'rgb(13,148,136)'], dark: ['rgb(52,211,153)', 'rgb(20,184,166)'] },
  { id: 'rose', label: 'Rose', light: ['rgb(225,29,72)', 'rgb(236,72,153)'], dark: ['rgb(251,113,133)', 'rgb(236,72,153)'] },
  { id: 'crimson', label: 'Crimson', light: ['rgb(220,38,38)', 'rgb(234,88,12)'], dark: ['rgb(248,113,113)', 'rgb(234,88,12)'] },
  { id: 'indigo', label: 'Indigo', light: ['rgb(79,70,229)', 'rgb(124,58,237)'], dark: ['rgb(129,140,248)', 'rgb(139,92,246)'] },
  { id: 'sky', label: 'Sky', light: ['rgb(2,132,199)', 'rgb(79,70,229)'], dark: ['rgb(56,189,248)', 'rgb(99,102,241)'] },
  { id: 'lime', label: 'Lime', light: ['rgb(77,124,15)', 'rgb(5,150,105)'], dark: ['rgb(163,230,53)', 'rgb(16,185,129)'] },
  { id: 'gold', label: 'Gold', light: ['rgb(180,83,9)', 'rgb(217,119,6)'], dark: ['rgb(250,204,21)', 'rgb(245,158,11)'] },
  { id: 'teal', label: 'Teal', light: ['rgb(13,148,136)', 'rgb(8,145,178)'], dark: ['rgb(45,212,191)', 'rgb(6,182,212)'] },
];
export const DEFAULT_THEME = { mode: 'light' as Mode, accent: 'orange' as Accent };
export const isMode = (v: unknown): v is Mode => v === 'light' || v === 'dark';
export const isAccent = (v: unknown): v is Accent => ACCENTS.some((a) => a.id === v);
/** "light-orange" ⇄ { mode, accent } — the format stored on user profiles. */
export const encodeTheme = (mode: Mode, accent: Accent) => `${mode}-${accent}`;
export function decodeTheme(v: unknown): { mode: Mode; accent: Accent } | null {
  const [m, a] = String(v || '').split('-');
  return isMode(m) && isAccent(a) ? { mode: m, accent: a } : null;
}
export const swatch = (a: (typeof ACCENTS)[number], mode: Mode) => `linear-gradient(135deg, ${a[mode][0]}, ${a[mode][1]})`;

interface ThemeCtx {
  mode: Mode; accent: Accent;
  setMode: (m: Mode) => void; setAccent: (a: Accent) => void; setTheme: (m: Mode, a: Accent) => void; toggle: () => void;
}
const Ctx = createContext<ThemeCtx | null>(null);

function readSaved() {
  try {
    const m = localStorage.getItem('udu-mode'); const a = localStorage.getItem('udu-accent');
    return { mode: isMode(m) ? m : null, accent: isAccent(a) ? a : null };
  } catch { return { mode: null, accent: null }; }
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const { data: settings } = useSettings();
  const [mode, setModeState] = useState<Mode>(() => readSaved().mode || DEFAULT_THEME.mode);
  const [accent, setAccentState] = useState<Accent>(() => readSaved().accent || DEFAULT_THEME.accent);

  // First visit: follow the defaults admins chose in Settings → Theme
  useEffect(() => {
    if (!settings) return;
    const saved = readSaved();
    if (!saved.mode && isMode(settings.theme.defaultMode)) setModeState(settings.theme.defaultMode);
    if (!saved.accent && isAccent(settings.theme.defaultAccent)) setAccentState(settings.theme.defaultAccent);
  }, [settings]);

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.mode = mode;
    root.dataset.accent = accent;
    root.classList.toggle('dark', mode === 'dark');
    const bg = getComputedStyle(root).getPropertyValue('--c-bg').trim().split(/\s+/).join(',');
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', bg ? `rgb(${bg})` : '#ffffff');
  }, [mode, accent]);

  const persist = (k: string, v: string) => { try { localStorage.setItem(k, v); } catch { /* private mode */ } };
  const setMode = (m: Mode) => { setModeState(m); persist('udu-mode', m); };
  const setAccent = (a: Accent) => { setAccentState(a); persist('udu-accent', a); };
  return (
    <Ctx.Provider value={{ mode, accent, setMode, setAccent, setTheme: (m, a) => { setMode(m); setAccent(a); }, toggle: () => setMode(mode === 'light' ? 'dark' : 'light') }}>
      {children}
    </Ctx.Provider>
  );
}

export function useTheme() {
  const c = useContext(Ctx);
  if (!c) throw new Error('useTheme must be used inside ThemeProvider');
  return c;
}
