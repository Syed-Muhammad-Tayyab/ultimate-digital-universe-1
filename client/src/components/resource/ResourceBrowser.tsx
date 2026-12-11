import { useState, type ReactNode } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { Award, Download, Flame, LayoutGrid, List, SlidersHorizontal, Sparkles, Star, X } from 'lucide-react';
import { api, qs } from '@/lib/api';
import type { Paged, Platform, Pricing, Resource } from '@/lib/types';
import { cn, PLATFORM_META, PLATFORMS, PRICING_META, PRICINGS, storage } from '@/lib/utils';
import { EmptyState, Pagination, Select } from '@/components/ui/primitives';
import { ResourceCard, ResourceGridSkeleton } from './ResourceCard';

const viewStore = storage<'grid' | 'row'>('udu-view', 'grid');

export interface NavItem { key: string; label: string; count?: number; to?: string; onClick?: () => void; active?: boolean }

/** Sidebar list in the Stitch style: label left, tabular count right, active item tinted. */
export function SideNav({ title, items }: { title: string; items: NavItem[] }) {
  return (
    <div className="flex flex-col gap-2">
      <h3 className="text-sm font-semibold">{title}</h3>
      <ul className="flex max-h-[420px] flex-col gap-0.5 overflow-y-auto pr-1">
        {items.map((i) => {
          const cls = cn('flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-sm transition duration-150',
            i.active ? 'bg-accent/10 font-semibold text-accent' : 'text-muted hover:bg-elev hover:text-fg');
          const inner = <><span className="truncate">{i.label}</span>{i.count !== undefined && <span className="font-mono text-[11px] tabular-nums">{i.count}</span>}</>;
          return <li key={i.key}>{i.to ? <Link to={i.to} className={cls}>{inner}</Link> : <button type="button" onClick={i.onClick} className={cls}>{inner}</button>}</li>;
        })}
      </ul>
    </div>
  );
}

/** URL-synced filters + results. Layout follows the Stitch catalog: filter sidebar (3/12) + 3-column grid (9/12). */
export function ResourceBrowser({ category, subcategory, hideSearchTerm, emptyAction, nav, title = 'Browse software' }: {
  category?: string; subcategory?: string; hideSearchTerm?: boolean; emptyAction?: ReactNode; nav?: ReactNode; title?: string;
}) {
  const [sp, setSp] = useSearchParams();
  const [view, setView] = useState<'grid' | 'row'>(viewStore.get);
  const [mobileFilters, setMobileFilters] = useState(false);

  const q = sp.get('q') || '';
  const pricing = (sp.get('pricing') || '').split(',').filter(Boolean) as Pricing[];
  const platform = (sp.get('platform') || '').split(',').filter(Boolean) as Platform[];
  const sort = sp.get('sort') || (q ? 'relevance' : 'popular');
  const page = Number(sp.get('page') || 1);
  const flags = { featured: sp.get('featured') === '1', trending: sp.get('trending') === '1', editors: sp.get('editors') === '1', download: sp.get('download') === '1' };
  const newDays = sp.get('new') || '';

  const params = { q, category, subcategory, pricing, platform, sort, page, limit: 24, ...flags, new: newDays };
  const { data, isLoading, isFetching, isError, refetch } = useQuery({
    queryKey: ['resources', params],
    queryFn: () => api.get<Paged<Resource>>(`resources${qs(params as never)}`),
    placeholderData: keepPreviousData,
  });

  const update = (patch: Record<string, string | null>) => {
    const next = new URLSearchParams(sp);
    for (const [k, v] of Object.entries(patch)) { if (v) next.set(k, v); else next.delete(k); }
    if (!('page' in patch)) next.delete('page');
    setSp(next, { replace: true });
  };
  const toggleIn = (key: string, list: string[], v: string) =>
    update({ [key]: (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]).join(',') || null });
  const activeCount = pricing.length + platform.length + Object.values(flags).filter(Boolean).length + (newDays ? 1 : 0);
  const clearAll = () => update({ pricing: null, platform: null, featured: null, trending: null, editors: null, download: null, new: null });
  const chip = (on: boolean) => cn('inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition duration-150',
    on ? 'bg-accent text-on-accent' : 'border bg-surface text-fg hover:bg-elev');

  const Filters = (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-xl font-semibold">Filters</h2>
        <button type="button" onClick={clearAll} className="text-xs font-semibold text-accent hover:underline disabled:opacity-40" disabled={!activeCount}>Reset all</button>
      </div>
      {nav}
      <div className={cn('flex flex-col gap-2', nav && 'border-t pt-5')}>
        <h3 className="text-sm font-semibold">License &amp; price</h3>
        <div className="flex flex-wrap gap-2">
          <button type="button" aria-pressed={!pricing.length} onClick={() => update({ pricing: null })} className={chip(!pricing.length)}>All</button>
          {PRICINGS.map((p) => <button type="button" key={p} aria-pressed={pricing.includes(p)} onClick={() => toggleIn('pricing', pricing, p)} className={chip(pricing.includes(p))}>{PRICING_META[p].label}</button>)}
        </div>
      </div>
      <div className="flex flex-col gap-2 border-t pt-5">
        <h3 className="text-sm font-semibold">Operating system</h3>
        <div className="flex flex-wrap gap-2">
          <button type="button" aria-pressed={!platform.length} onClick={() => update({ platform: null })} className={chip(!platform.length)}>All OS</button>
          {PLATFORMS.map((p) => <button type="button" key={p} aria-pressed={platform.includes(p)} onClick={() => toggleIn('platform', platform, p)} className={chip(platform.includes(p))}>{PLATFORM_META[p].label}</button>)}
        </div>
      </div>
      <div className="flex flex-col gap-2 border-t pt-5">
        <h3 className="text-sm font-semibold">Highlights</h3>
        <div className="flex flex-wrap gap-2">
          {([['featured', 'Featured', Star], ['trending', 'Trending', Flame], ['editors', 'Editor’s pick', Award], ['download', 'Official download', Download]] as const).map(([k, label, I]) => (
            <button type="button" key={k} aria-pressed={flags[k]} onClick={() => update({ [k]: flags[k] ? null : '1' })} className={chip(flags[k])}><I className="h-3.5 w-3.5" />{label}</button>
          ))}
          <button type="button" aria-pressed={!!newDays} onClick={() => update({ new: newDays ? null : '30', sort: newDays ? null : 'recent' })} className={chip(!!newDays)}><Sparkles className="h-3.5 w-3.5" />New this month</button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="grid items-start gap-8 lg:grid-cols-12">
      <aside className="hidden lg:col-span-3 lg:block" aria-label="Filter catalog">
        <div className="sticky top-24 rounded-2xl border bg-surface p-6">{Filters}</div>
      </aside>

      <section className="min-w-0 lg:col-span-9" aria-label="Results">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <h2 className="font-display text-2xl font-semibold">{title}</h2>
            <span className="rounded-full bg-elev px-2.5 py-0.5 font-mono text-[11px] tabular-nums text-muted" aria-live="polite">
              {isLoading ? '…' : `${data?.total ?? 0} ${data?.total === 1 ? 'app' : 'apps'}`}
            </span>
            {isFetching && !isLoading && <span className="h-2 w-2 animate-pulse rounded-full bg-accent" />}
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => setMobileFilters(true)} className="btn-ghost h-9 lg:hidden"><SlidersHorizontal className="h-4 w-4" /> Filters {activeCount > 0 && <span className="rounded-full bg-accent px-1.5 font-mono text-[10px] text-white">{activeCount}</span>}</button>
            <label htmlFor="sort" className="hidden text-xs text-muted sm:block">Sort by</label>
            <Select id="sort" value={sort} onChange={(e) => update({ sort: e.target.value })} className="h-9 w-40 rounded-full text-xs">
              {q && <option value="relevance">Most relevant</option>}
              <option value="popular">Most popular</option>
              <option value="recent">Recently added</option>
              <option value="clicks">Most visited</option>
              <option value="az">Name A–Z</option>
              <option value="za">Name Z–A</option>
            </Select>
            <div className="flex rounded-full border p-0.5">
              {(['grid', 'row'] as const).map((v) => (
                <button key={v} onClick={() => { setView(v); viewStore.set(v); }} aria-pressed={view === v} aria-label={v === 'grid' ? 'Grid view' : 'List view'}
                  className={cn('grid h-8 w-8 place-items-center rounded-full', view === v ? 'bg-accent text-on-accent' : 'text-muted')}>
                  {v === 'grid' ? <LayoutGrid className="h-4 w-4" /> : <List className="h-4 w-4" />}
                </button>
              ))}
            </div>
          </div>
        </div>

        {(activeCount > 0 || (q && !hideSearchTerm)) && (
          <div className="mb-5 flex flex-wrap gap-2">
            {q && !hideSearchTerm && <ActiveChip label={`“${q}”`} onRemove={() => update({ q: null })} />}
            {pricing.map((p) => <ActiveChip key={p} label={PRICING_META[p].label} onRemove={() => toggleIn('pricing', pricing, p)} />)}
            {platform.map((p) => <ActiveChip key={p} label={PLATFORM_META[p].label} onRemove={() => toggleIn('platform', platform, p)} />)}
            {Object.entries(flags).filter(([, v]) => v).map(([k]) => <ActiveChip key={k} label={k === 'editors' ? 'Editor’s pick' : k === 'download' ? 'Official download' : k[0].toUpperCase() + k.slice(1)} onRemove={() => update({ [k]: null })} />)}
            {newDays && <ActiveChip label="New this month" onRemove={() => update({ new: null })} />}
          </div>
        )}

        {isError ? (
          <EmptyState title="We couldn’t load resources" text="Check your connection and try again." action={<button className="btn-primary" onClick={() => refetch()}>Retry</button>} />
        ) : isLoading ? <ResourceGridSkeleton count={9} cols="md:grid-cols-2 xl:grid-cols-3" /> : !data?.items.length ? (
          <EmptyState title="No software matches these filters" text="Try removing a filter or searching for something broader." action={activeCount ? <button className="btn-primary" onClick={clearAll}>Reset filters</button> : emptyAction} />
        ) : (
          <div className={cn('transition-opacity', isFetching && 'opacity-60')}>
            {view === 'grid' ? (
              <div className="grid items-stretch gap-6 md:grid-cols-2 xl:grid-cols-3">{data.items.map((r) => <ResourceCard key={r.id} r={r} />)}</div>
            ) : (
              <div className="space-y-3">{data.items.map((r) => <ResourceCard key={r.id} r={r} variant="row" />)}</div>
            )}
            <Pagination page={data.page} pages={data.pages} onChange={(p) => { update({ page: String(p) }); window.scrollTo({ top: 0, behavior: 'smooth' }); }} />
          </div>
        )}
      </section>

      {mobileFilters && (
        <div className="fixed inset-0 z-[75] lg:hidden">
          <div className="absolute inset-0 bg-black/40" onClick={() => setMobileFilters(false)} />
          <div className="absolute inset-x-0 bottom-0 max-h-[85vh] overflow-y-auto rounded-t-3xl border-t bg-surface p-6">
            <button onClick={() => setMobileFilters(false)} aria-label="Close filters" className="absolute right-5 top-5 grid h-9 w-9 place-items-center rounded-full border"><X className="h-4 w-4" /></button>
            {Filters}
            <button className="btn-primary mt-8 w-full" onClick={() => setMobileFilters(false)}>Show {data?.total ?? ''} results</button>
          </div>
        </div>
      )}
    </div>
  );
}

function ActiveChip({ label, onRemove }: { label: string; onRemove: () => void }) {
  return <span className="inline-flex items-center gap-1.5 rounded-full bg-accent/10 px-3 py-1 text-xs font-medium text-accent">{label}<button onClick={onRemove} aria-label={`Remove ${label} filter`}><X className="h-3 w-3" /></button></span>;
}
