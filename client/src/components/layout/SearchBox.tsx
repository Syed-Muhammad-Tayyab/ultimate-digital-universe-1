import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowRight, CornerDownLeft, FolderTree, Layers, Search, Sparkles } from 'lucide-react';
import { api } from '@/lib/api';
import { useDebounce } from '@/hooks/useDebounce';
import { cn } from '@/lib/utils';
import { CategoryIcon } from '@/lib/icons';
import { ResourceLogo, PricingBadge } from '@/components/resource/bits';
import type { Pricing } from '@/lib/types';

interface Suggest {
  resources: { id: number; name: string; slug: string; short_description: string; website_url: string; logo_url: string | null; pricing: Pricing; category_name: string; category_color: string }[];
  categories: { name: string; slug: string; icon: string; color: string }[];
  subcategories: { name: string; slug: string; category_slug: string; category_name: string }[];
}

const POPULAR = ['VS Code', 'Kali Linux', 'ChatGPT', 'OBS Studio', 'Figma', 'Docker', 'Steam', 'Blender'];

export function SearchBox({ size = 'md', autoFocus, onDone, placeholder }: { size?: 'sm' | 'md' | 'lg'; autoFocus?: boolean; onDone?: () => void; placeholder?: string }) {
  const nav = useNavigate();
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const dq = useDebounce(q.trim(), 180);
  const wrap = useRef<HTMLDivElement>(null);
  const { data, isFetching } = useQuery({
    queryKey: ['suggest', dq],
    queryFn: () => api.get<Suggest>(`resources/suggest?q=${encodeURIComponent(dq)}`),
    enabled: dq.length > 0,
    staleTime: 60_000,
  });

  useEffect(() => {
    const onDoc = (e: MouseEvent) => { if (!wrap.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, []);
  useEffect(() => setActive(-1), [dq]);

  type Item = { key: string; go: () => void };
  const items: Item[] = [
    ...(data?.resources || []).map((r) => ({ key: `r${r.id}`, go: () => nav(`/resource/${r.slug}`) })),
    ...(data?.categories || []).map((c) => ({ key: `c${c.slug}`, go: () => nav(`/category/${c.slug}`) })),
    ...(data?.subcategories || []).map((s) => ({ key: `s${s.category_slug}${s.slug}`, go: () => nav(`/category/${s.category_slug}/${s.slug}`) })),
  ];

  const finish = () => { setOpen(false); setQ(''); onDone?.(); };
  const submit = (smart = false) => {
    if (active >= 0 && items[active]) { items[active].go(); finish(); return; }
    if (!q.trim()) return;
    nav(`/explore?q=${encodeURIComponent(q.trim())}${smart ? '&mode=smart' : ''}`);
    finish();
  };
  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setOpen(true); setActive((a) => Math.min(a + 1, items.length - 1)); }
    if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => Math.max(a - 1, -1)); }
    if (e.key === 'Escape') { setOpen(false); onDone?.(); }
  };
  const isLg = size === 'lg';
  let idx = -1;

  return (
    <div ref={wrap} className="relative w-full">
      <form onSubmit={(e) => { e.preventDefault(); submit(); }}
        className={cn('flex items-center gap-3 border transition duration-150',
          size === 'sm' ? 'h-11 rounded-full bg-elev/70 pl-4 pr-1 focus-within:border-accent/60 focus-within:bg-surface'
            : isLg ? 'h-16 rounded-full bg-surface pl-6 pr-2 shadow-ambient focus-within:border-accent/50 focus-within:shadow-glow'
            : 'h-12 rounded-full bg-surface pl-4 pr-1.5 focus-within:border-accent/50')}>
        <Search className={cn('shrink-0 text-muted', isLg ? 'h-5 w-5' : 'h-4 w-4')} />
        <input value={q} autoFocus={autoFocus} onChange={(e) => { setQ(e.target.value); setOpen(true); }} onFocus={() => setOpen(true)} onKeyDown={onKey}
          placeholder={placeholder || 'Search software, games, AI tools…'} aria-label="Search the directory" role="combobox" aria-expanded={open} aria-autocomplete="list"
          className={cn('h-full min-w-0 flex-1 bg-transparent outline-none placeholder:text-subtle', isLg ? 'text-base' : 'text-sm')} />
        {isLg && (
          <button type="button" onClick={() => submit(true)} className="hidden items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold text-accent transition hover:bg-accent/10 sm:flex" title="Describe what you need in plain words">
            <Sparkles className="h-3.5 w-3.5" /> Smart search
          </button>
        )}
        <button type="submit" className={cn('btn-primary', isLg ? 'h-12 px-6' : size === 'sm' ? 'h-9 px-4 text-xs' : 'h-9 px-3')} aria-label="Search">
          {isLg ? <>Search <ArrowRight className="h-4 w-4" /></> : size === 'sm' ? 'Search' : <ArrowRight className="h-4 w-4" />}
        </button>
      </form>

      {open && (
        <div className={cn('absolute top-full z-50 mt-2 max-h-[70vh] overflow-y-auto rounded-2xl border bg-surface p-2 text-left shadow-lift', size === 'sm' ? 'left-0 w-[min(560px,90vw)]' : 'inset-x-0')} role="listbox">
          {!dq ? (
            <div className="p-3">
              <div className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-subtle">Popular searches</div>
              <div className="flex flex-wrap gap-2">
                {POPULAR.map((p) => <button key={p} type="button" className="chip" onClick={() => setQ(p)}>{p}</button>)}
              </div>
              <p className="mt-4 flex items-center gap-2 text-xs text-subtle"><Sparkles className="h-3.5 w-3.5 text-accent" /> Try “free video editor for linux” or “alternatives to photoshop”.</p>
            </div>
          ) : isFetching && !data ? (
            <div className="space-y-2 p-2">{[0, 1, 2].map((i) => <div key={i} className="skeleton h-12" />)}</div>
          ) : items.length === 0 ? (
            <div className="p-4 text-sm text-muted">No direct matches. Press <kbd className="rounded border px-1.5 text-xs">Enter</kbd> to search everything for “{dq}”.</div>
          ) : (
            <>
              {!!data?.resources.length && <div className="px-3 pb-1 pt-2 text-[11px] font-semibold uppercase tracking-wider text-subtle">Resources</div>}
              {data?.resources.map((r) => { idx += 1; const i = idx; return (
                <button key={r.id} type="button" onMouseEnter={() => setActive(i)} onClick={() => { items[i].go(); finish(); }}
                  className={cn('flex w-full items-center gap-3 rounded-xl p-2.5 text-left transition', active === i ? 'bg-accent/15' : 'hover:bg-elev')}>
                  <ResourceLogo r={r} size={36} />
                  <span className="min-w-0 flex-1"><span className="block truncate text-sm font-semibold">{r.name}</span><span className="block truncate text-xs text-muted">{r.short_description}</span></span>
                  <PricingBadge pricing={r.pricing} className="hidden sm:inline-flex" />
                </button>
              ); })}
              {!!data?.categories.length && <div className="px-3 pb-1 pt-3 text-[11px] font-semibold uppercase tracking-wider text-subtle">Categories</div>}
              {data?.categories.map((c) => { idx += 1; const i = idx; return (
                <button key={c.slug} type="button" onMouseEnter={() => setActive(i)} onClick={() => { items[i].go(); finish(); }}
                  className={cn('flex w-full items-center gap-3 rounded-xl p-2.5 text-left text-sm', active === i ? 'bg-accent/15' : 'hover:bg-elev')}>
                  <span className="grid h-9 w-9 place-items-center rounded-xl" style={{ background: `${c.color}22` }}><CategoryIcon name={c.icon} className="h-4 w-4" style={{ color: c.color }} /></span>
                  {c.name} <Layers className="ml-auto h-3.5 w-3.5 text-subtle" />
                </button>
              ); })}
              {!!data?.subcategories.length && <div className="px-3 pb-1 pt-3 text-[11px] font-semibold uppercase tracking-wider text-subtle">Subcategories</div>}
              {data?.subcategories.map((s) => { idx += 1; const i = idx; return (
                <button key={s.category_slug + s.slug} type="button" onMouseEnter={() => setActive(i)} onClick={() => { items[i].go(); finish(); }}
                  className={cn('flex w-full items-center gap-3 rounded-xl p-2.5 text-left text-sm', active === i ? 'bg-accent/15' : 'hover:bg-elev')}>
                  <FolderTree className="h-4 w-4 text-subtle" /> {s.name} <span className="text-xs text-subtle">in {s.category_name}</span>
                </button>
              ); })}
              <div className="mt-1 flex items-center justify-between border-t px-3 pt-2 text-[11px] text-subtle">
                <span>↑↓ to navigate · <CornerDownLeft className="inline h-3 w-3" /> to open</span>
                <button type="button" className="font-semibold text-accent" onClick={() => submit()}>See all results →</button>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
