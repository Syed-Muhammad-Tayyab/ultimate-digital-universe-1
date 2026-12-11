import { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Sparkles, Search, Wand2, X } from 'lucide-react';
import { api } from '@/lib/api';
import type { Resource } from '@/lib/types';
import { cn, PLATFORM_META, PRICING_META } from '@/lib/utils';
import { Seo } from '@/components/ui/Seo';
import { EmptyState } from '@/components/ui/primitives';
import { ResourceBrowser, SideNav } from '@/components/resource/ResourceBrowser';
import { Spotlight } from '@/components/resource/Spotlight';
import { useCategories } from '@/hooks/useCategories';
import { useStats } from '@/hooks/useSettings';
import { ResourceCard, ResourceGridSkeleton } from '@/components/resource/ResourceCard';
import { RecentlyViewed } from '@/components/resource/RecentlyViewed';

interface Discovery {
  query: string; total: number; items: Resource[];
  interpretation: { platforms: string[]; pricing: string[]; categories: string[]; terms: string[]; alternativeTo: string | null };
}
const EXAMPLES = ['free video editor for linux', 'alternatives to photoshop', 'open source password manager', 'ai image generator', 'vpn for android', 'browser games'];

export default function Explore() {
  const [sp, setSp] = useSearchParams();
  const smart = sp.get('mode') === 'smart';
  const q = sp.get('q') || '';
  const category = sp.get('category') || '';
  const { data: cats } = useCategories();
  const { data: stats } = useStats();
  const setCategory = (c: string | null) => { const n = new URLSearchParams(sp); if (c) n.set('category', c); else n.delete('category'); n.delete('page'); setSp(n, { replace: true }); };
  const [text, setText] = useState(q);
  useEffect(() => setText(q), [q]);

  const discovery = useQuery({
    queryKey: ['discover', q],
    queryFn: () => api.get<Discovery>(`resources/discover?q=${encodeURIComponent(q)}`),
    enabled: smart && q.trim().length >= 2,
  });

  const submit = (e?: React.FormEvent, value = text) => {
    e?.preventDefault();
    const next = new URLSearchParams(sp);
    if (value.trim()) next.set('q', value.trim()); else next.delete('q');
    next.delete('page');
    setSp(next);
  };
  const setMode = (m: 'smart' | 'classic') => {
    const next = new URLSearchParams(sp);
    if (m === 'smart') next.set('mode', 'smart'); else next.delete('mode');
    setSp(next);
  };

  return (
    <>
      <Seo title={q ? `Search: ${q}` : 'Explore all resources'} description="Search and filter thousands of verified software, games, AI tools and developer resources." />
      <div className="container pt-8">
        <nav className="mb-4 flex items-center gap-1.5 text-xs text-muted" aria-label="Breadcrumb"><Link to="/" className="hover:text-fg">Home</Link><span>/</span><span className="text-fg">Catalog</span>{q && <><span>/</span><span className="text-fg">“{q}”</span></>}</nav>
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h1 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">{smart ? 'Describe it. We’ll find it.' : q ? <>Results for <span className="text-accent">“{q}”</span></> : 'Software catalog'}</h1>
            <p className="mt-2 text-muted">{smart ? 'Mention a platform, a budget or a tool you want to replace.' : 'Every listing links to the publisher’s official website or download page.'}</p>
          </div>
          <div className="flex w-fit rounded-full border bg-surface p-1 text-sm">
            <button onClick={() => setMode('classic')} className={cn('rounded-full px-4 py-1.5 font-semibold', !smart ? 'bg-accent text-on-accent' : 'text-muted')}>Classic</button>
            <button onClick={() => setMode('smart')} className={cn('flex items-center gap-1.5 rounded-full px-4 py-1.5 font-semibold', smart ? 'bg-accent text-on-accent' : 'text-muted')}><Sparkles className="h-3.5 w-3.5" />Smart discovery</button>
          </div>
        </div>
        <form onSubmit={submit} className="mt-6 flex h-14 max-w-3xl items-center gap-3 rounded-full border bg-surface pl-5 pr-2 shadow-ambient focus-within:border-accent/50">
          {smart ? <Wand2 className="h-5 w-5 text-accent" /> : <Search className="h-5 w-5 text-muted" />}
          <input value={text} onChange={(e) => setText(e.target.value)} aria-label="Search"
            placeholder={smart ? 'e.g. a free screen recorder for windows' : 'Search by name, feature, category or platform…'}
            className="h-full min-w-0 flex-1 bg-transparent outline-none placeholder:text-subtle" />
          {text && <button type="button" onClick={() => { setText(''); submit(undefined, ''); }} aria-label="Clear search" className="text-subtle hover:text-fg"><X className="h-4 w-4" /></button>}
          <button className="btn-primary h-10">{smart ? 'Discover' : 'Search'}</button>
        </form>
        {smart && <div className="mt-3 flex flex-wrap gap-2">{EXAMPLES.map((ex) => <button key={ex} onClick={() => { setText(ex); submit(undefined, ex); }} className="chip">{ex}</button>)}</div>}
      </div>

      <div className="container space-y-8 py-8">
        {!smart && !q && !category && <Spotlight />}
        <RecentlyViewed />
        {smart ? (
          !q ? (
            <EmptyState icon={<Sparkles className="h-7 w-7" />} title="Tell us what you’re looking for" text="Use everyday language — mention a platform, a budget or a tool you want to replace." />
          ) : discovery.isLoading ? <ResourceGridSkeleton /> : discovery.data ? (
            <>
              <div className="mb-6 flex flex-wrap items-center gap-2 rounded-2xl border bg-surface/50 p-4 text-sm">
                <span className="mr-1 font-semibold text-muted">Understood as:</span>
                {discovery.data.interpretation.alternativeTo && <span className="chip chip-active">Alternatives to {discovery.data.interpretation.alternativeTo}</span>}
                {discovery.data.interpretation.platforms.map((p) => <span key={p} className="chip chip-active">{PLATFORM_META[p as keyof typeof PLATFORM_META]?.label || p}</span>)}
                {discovery.data.interpretation.pricing.map((p) => <span key={p} className="chip chip-active">{PRICING_META[p as keyof typeof PRICING_META]?.label || p}</span>)}
                {discovery.data.interpretation.categories.map((c) => <Link to={`/category/${c}`} key={c} className="chip">{c.replace(/-/g, ' ')}</Link>)}
                {discovery.data.interpretation.terms.map((t) => <span key={t} className="chip">“{t}”</span>)}
                <span className="ml-auto text-subtle">{discovery.data.total} match{discovery.data.total === 1 ? '' : 'es'}</span>
              </div>
              {discovery.data.items.length ? (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{discovery.data.items.map((r) => <ResourceCard key={r.id} r={r} />)}</div>
              ) : <EmptyState title="Nothing matched that description" text="Try fewer words, or switch to classic search." action={<button className="btn-primary" onClick={() => setMode('classic')}>Classic search</button>} />}
            </>
          ) : null
        ) : (
          <ResourceBrowser hideSearchTerm category={category || undefined} title={cats?.find((c) => c.slug === category)?.name || 'Browse software'}
            nav={<SideNav title="Category" items={[
              { key: 'all', label: 'All software', count: stats?.resources, active: !category, onClick: () => setCategory(null) },
              ...(cats || []).map((c) => ({ key: c.slug, label: c.name, count: Number(c.resource_count), active: category === c.slug, onClick: () => setCategory(c.slug) })),
            ]} />}
            emptyAction={<Link to="/submit" className="btn-primary">Suggest a resource</Link>} />
        )}
      </div>
    </>
  );
}
