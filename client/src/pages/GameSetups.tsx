// Game Setups — every game with its official purchase / download source and authorised third-party stores.
// Developed by Syed Muhammad Tayyab
import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { BadgeCheck, Gamepad2, Search, ShieldAlert, ShieldCheck, Store, Tags } from 'lucide-react';
import { api } from '@/lib/api';
import type { GameSetup, GameStore } from '@/lib/types';
import { cn, PRICING_META } from '@/lib/utils';
import { Seo } from '@/components/ui/Seo';
import { EmptyState } from '@/components/ui/primitives';
import { ResourceLogo } from '@/components/resource/bits';
import { PlatformPills } from '@/components/resource/ResourceCard';
import { isPaid, OfficialGetButton, StoreButtons } from '@/components/resource/GameStoreLinks';

type Tab = 'official' | 'third-party';
type Price = 'all' | 'paid' | 'free';

export default function GameSetups() {
  const [sp, setSp] = useSearchParams();
  const tab: Tab = sp.get('tab') === 'third-party' ? 'third-party' : 'official';
  const [q, setQ] = useState('');
  const [genre, setGenre] = useState('all');
  const [price, setPrice] = useState<Price>('all');
  const { data, isLoading } = useQuery({ queryKey: ['game-setups'], queryFn: () => api.get<{ games: GameSetup[]; stores: GameStore[] }>('public/game-setups') });

  const official = data?.stores.filter((s) => s.type === 'official') || [];
  const resellers = data?.stores.filter((s) => s.type === 'reseller') || [];
  const genres = useMemo(() => {
    const m = new Map<string, string>();
    data?.games.forEach((g) => g.genre_slug && g.genre && m.set(g.genre_slug, g.genre));
    return [...m.entries()].sort((a, b) => a[1].localeCompare(b[1]));
  }, [data]);
  const games = (data?.games || []).filter((g) =>
    (genre === 'all' || g.genre_slug === genre)
    && (price === 'all' || (price === 'paid' ? isPaid(g.pricing) : !isPaid(g.pricing)))
    && (!q || `${g.name} ${g.genre} ${g.short_description}`.toLowerCase().includes(q.toLowerCase())));

  const setTab = (t: Tab) => setSp(t === 'official' ? {} : { tab: t }, { replace: true });

  return (
    <>
      <Seo title="Game Setups — official & authorised stores" description="Get every game the safe way: buy or download from the official publisher, or compare authorised third-party stores. No cracked setups, ever." />
      <div className="container py-10 sm:py-14">
        <nav aria-label="Breadcrumb" className="mb-4 flex items-center gap-1.5 text-xs text-muted">
          <Link to="/" className="hover:text-fg">Home</Link><span aria-hidden>/</span><span className="text-fg">Game Setups</span>
        </nav>

        {/* Header */}
        <section className="relative overflow-hidden rounded-3xl border bg-surface p-6 shadow-ambient sm:p-10">
          <div aria-hidden className="absolute -right-24 -top-24 h-72 w-72 rounded-full opacity-25 blur-3xl" style={{ background: 'linear-gradient(135deg, rgb(var(--c-accent)), rgb(var(--c-accent2)))' }} />
          <div className="relative grid items-end gap-8 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <div className="eyebrow mb-3"><Gamepad2 className="h-3.5 w-3.5" /> Game Setups</div>
              <h1 className="text-4xl font-semibold leading-[1.05] sm:text-5xl">Get every game <span className="text-gradient">the safe way</span></h1>
              <p className="mt-4 max-w-2xl text-muted">
                <b className="text-fg">Official</b>: buy or download straight from the publisher and first-party stores.{' '}
                <b className="text-fg">Third-party</b>: compare authorised resellers that sell legitimate keys, often at a discount.
              </p>
            </div>
            <dl className="grid grid-cols-3 gap-3 lg:col-span-4">
              {[[data?.games.length ?? '—', 'Games'], [official.length || '—', 'Official stores'], [resellers.length || '—', 'Authorised sellers']].map(([n, l]) => (
                <div key={l} className="rounded-2xl border bg-bg/60 p-3 text-center">
                  <dt className="sr-only">{l}</dt>
                  <dd className="font-mono text-2xl font-semibold tabular-nums">{n}</dd>
                  <dd className="text-[11px] text-muted">{l}</dd>
                </div>
              ))}
            </dl>
          </div>

          {/* Section switcher */}
          <div role="tablist" aria-label="Where to get games" className="relative mt-8 grid gap-3 sm:grid-cols-2">
            {([
              ['official', 'Official', 'Publisher website + Steam, Epic, Xbox and PlayStation stores', BadgeCheck],
              ['third-party', 'Third-party', 'Authorised resellers: GOG, Humble, Fanatical, Green Man Gaming…', Tags],
            ] as const).map(([id, label, text, Icon]) => (
              <button key={id} role="tab" aria-selected={tab === id} onClick={() => setTab(id)}
                className={cn('flex items-center gap-4 rounded-2xl border p-4 text-left transition',
                  tab === id ? 'border-accent bg-accent/10 shadow-glow' : 'bg-bg/50 hover:border-accent/40')}>
                <span className={cn('grid h-11 w-11 shrink-0 place-items-center rounded-xl', tab === id ? 'bg-accent text-on-accent' : 'bg-elev text-muted')}><Icon className="h-5 w-5" /></span>
                <span><span className="block font-display text-lg font-semibold">{label}</span><span className="block text-xs text-muted">{text}</span></span>
              </button>
            ))}
          </div>
        </section>

        {tab === 'third-party' && (
          <div className="mt-6 flex gap-3 rounded-2xl border border-warn/30 bg-warn/10 p-4 text-sm">
            <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-warn" />
            <p><b>Only authorised sellers are listed.</b> They sell legitimate keys that you redeem on Steam, GOG, Epic, Xbox or PlayStation. Cracked “repack” setups from unofficial sites are a common source of malware and break the game’s licence, so Ultimate Digital Universe never links to them.</p>
          </div>
        )}

        {/* Filters */}
        <div className="mt-8 flex flex-col gap-4 lg:flex-row lg:items-center">
          <label className="relative block lg:w-80">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-subtle" />
            <input className="input rounded-full pl-10" placeholder="Search games…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search games" />
          </label>
          <div className="flex gap-1 rounded-full border bg-surface p-1 text-sm" role="radiogroup" aria-label="Price">
            {(['all', 'paid', 'free'] as Price[]).map((p) => (
              <button key={p} role="radio" aria-checked={price === p} onClick={() => setPrice(p)}
                className={cn('rounded-full px-4 py-1.5 font-semibold', price === p ? 'bg-accent text-on-accent' : 'text-muted hover:text-fg')}>
                {p === 'all' ? 'All' : p === 'paid' ? 'Buy' : 'Free to play'}
              </button>
            ))}
          </div>
          <div className="flex flex-1 gap-1.5 overflow-x-auto scrollbar-none">
            {[['all', 'All genres'] as [string, string], ...genres].map(([id, label]) => (
              <button key={id} onClick={() => setGenre(id)}
                className={cn('whitespace-nowrap rounded-full border px-3 py-1.5 text-xs font-semibold', genre === id ? 'border-accent bg-accent/10 text-accent' : 'bg-surface text-muted hover:text-fg')}>
                {label.replace(' Games', '')}
              </button>
            ))}
          </div>
        </div>

        {/* Games */}
        <div className="mt-6">
          {isLoading ? (
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{Array.from({ length: 6 }).map((_, i) => <div key={i} className="skeleton h-72 rounded-2xl" />)}</div>
          ) : !games.length ? (
            <EmptyState icon={<Gamepad2 className="h-7 w-7" />} title="No games match" text="Try another genre or clear the search." />
          ) : (
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {games.map((g, i) => (
                <motion.article key={g.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: Math.min(i, 8) * 0.04 }}
                  className="flex flex-col gap-4 rounded-2xl border bg-surface p-5 shadow-ambient">
                  <header className="flex items-start gap-3">
                    <ResourceLogo r={g} size={52} />
                    <div className="min-w-0 flex-1">
                      <Link to={`/resource/${g.slug}`} className="block truncate font-display text-lg font-semibold hover:text-accent">{g.name}</Link>
                      <div className="text-xs text-muted">{g.genre || 'Game'}</div>
                    </div>
                    <span className={cn('rounded-full px-2.5 py-0.5 text-[11px] font-semibold', isPaid(g.pricing) ? 'bg-accent/10 text-accent' : 'bg-ok/10 text-ok')}>
                      {isPaid(g.pricing) ? 'Buy' : PRICING_META[g.pricing].label === 'Freemium' ? 'Free + extras' : 'Free'}
                    </span>
                  </header>
                  <p className="line-clamp-2 text-sm text-muted">{g.short_description}</p>
                  <div className="flex"><PlatformPills r={g} /></div>

                  {tab === 'official' ? (
                    <div className="mt-auto flex flex-col gap-3">
                      <OfficialGetButton g={g} className="h-11 w-full" />
                      <div className="text-[11px] font-semibold uppercase tracking-wider text-subtle">Official stores</div>
                      <StoreButtons slug={g.slug} stores={official} size="sm" />
                    </div>
                  ) : (
                    <div className="mt-auto flex flex-col gap-3">
                      <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-subtle"><Store className="h-3.5 w-3.5" />Compare authorised sellers</div>
                      <StoreButtons slug={g.slug} stores={resellers} size="sm" />
                      <p className="flex items-center gap-1.5 text-[11px] text-subtle"><ShieldCheck className="h-3.5 w-3.5 text-ok" />Opens each store’s search for “{g.name}”.</p>
                    </div>
                  )}
                </motion.article>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
