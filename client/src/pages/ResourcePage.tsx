import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Helmet } from 'react-helmet-async';
import { toast } from 'sonner';
import {
  ArrowLeft, ArrowUpRight, BadgeCheck, BookOpen, Check, CheckCircle2, CircleAlert, CircleHelp, Copy, Download, Flag, FolderPlus,
  GitCompare, Share2, ShieldCheck, Tag, Award, Flame, Star,
} from 'lucide-react';
import { api } from '@/lib/api';
import type { ResourceDetail } from '@/lib/types';
import { cn, formatDate, goUrl, hostOf, number, PLATFORM_META, PLATFORMS, PRICING_META, timeAgo } from '@/lib/utils';
import { useLibrary } from '@/context/library';
import { useAuth } from '@/context/auth';
import { Seo } from '@/components/ui/Seo';
import { FavoriteButton, ResourceLogo } from '@/components/resource/bits';
import { ResourceCard } from '@/components/resource/ResourceCard';
import { AddToCollectionDialog, ReportDialog } from '@/components/resource/dialogs';
import { RecentlyViewed } from '@/components/resource/RecentlyViewed';
import { EmptyState, Skeleton } from '@/components/ui/primitives';
import NotFound from './NotFound';
import { useSettings } from '@/hooks/useSettings';
import { StoreButtons } from '@/components/resource/GameStoreLinks';

const PRICE_NOTE = { free: 'No cost', 'open-source': 'Free · open source', freemium: 'Free tier + paid plans', paid: 'Paid licence or subscription' } as const;
type Tab = 'overview' | 'alternatives' | 'details';

export default function ResourcePage() {
  const { slug } = useParams();
  const { isStaff } = useAuth();
  const { pushRecent, compare, toggleCompare } = useLibrary();
  const [report, setReport] = useState(false);
  const [collect, setCollect] = useState(false);
  const [shot, setShot] = useState(0);
  const [tab, setTab] = useState<Tab>('overview');
  const [copied, setCopied] = useState(false);
  const { data: settings } = useSettings();
  const stores = settings?.gameStores?.stores || [];

  const { data: r, isLoading, isError } = useQuery({
    queryKey: ['resource', slug],
    queryFn: () => api.get<ResourceDetail>(`resources/${slug}${isStaff ? '?preview=1' : ''}`),
    retry: false,
  });
  useEffect(() => { if (r?.slug && r.status === 'published') pushRecent(r.slug); }, [r?.slug, r?.status, pushRecent]);
  useEffect(() => { setShot(0); setTab('overview'); }, [slug]);

  if (isError) return <NotFound />;
  if (isLoading || !r) {
    return (
      <div className="container grid gap-8 py-10 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-8"><Skeleton className="h-16 w-2/3" /><Skeleton className="aspect-video rounded-2xl" /></div>
        <Skeleton className="h-[480px] rounded-2xl lg:col-span-4" />
      </div>
    );
  }

  const isGame = r.category_slug === 'gaming-entertainment' && !['gaming-launchers', 'game-emulators'].includes(r.subcategory_slug || '');
  const images = r.screenshots.length ? r.screenshots : r.category_image ? [r.category_image] : [];
  const official = r.download_url || r.website_url;
  const share = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) await navigator.share({ title: r.name, text: r.short_description, url });
      else { await navigator.clipboard.writeText(url); toast.success('Page link copied'); }
    } catch { /* cancelled */ }
  };
  const copyOfficial = async () => {
    try { await navigator.clipboard.writeText(official); setCopied(true); setTimeout(() => setCopied(false), 1800); } catch { toast.error('Could not copy'); }
  };
  const inCompare = compare.includes(r.slug);
  const verified = r.link_status === 'ok';
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': r.category_slug === 'gaming-entertainment' ? 'VideoGame' : 'SoftwareApplication',
    name: r.name, description: r.short_description, url: r.website_url, applicationCategory: r.category_name,
    operatingSystem: r.platforms.map((p) => PLATFORM_META[p].label).join(', '),
    offers: { '@type': 'Offer', price: r.pricing === 'paid' ? undefined : '0', priceCurrency: 'USD' },
  };
  const tabs: [Tab, string][] = [['overview', 'Overview'], ['alternatives', `Alternatives (${r.alternatives.length})`], ['details', 'Details & tags']];

  return (
    <>
      <Seo title={r.name} description={r.short_description} image={images[0]} />
      <Helmet><script type="application/ld+json">{JSON.stringify(jsonLd)}</script></Helmet>

      <div className="container flex flex-col gap-8 py-8">
        {/* Breadcrumb */}
        <nav className="flex flex-wrap items-center gap-2 text-sm text-muted" aria-label="Breadcrumb">
          <Link to="/explore" className="inline-flex items-center gap-1 font-semibold text-accent hover:underline"><ArrowLeft className="h-4 w-4" />Catalog</Link>
          <span aria-hidden>/</span><Link to={`/category/${r.category_slug}`} className="hover:text-fg">{r.category_name}</Link>
          {r.subcategory_slug && <><span aria-hidden>/</span><Link to={`/category/${r.category_slug}/${r.subcategory_slug}`} className="hover:text-fg">{r.subcategory_name}</Link></>}
          <span aria-hidden>/</span><span className="text-fg">{r.name}</span>
        </nav>

        {r.status === 'draft' && <div className="rounded-2xl border border-warn/40 bg-warn/10 px-4 py-3 text-sm text-warn">Draft preview — this resource is not visible to the public yet.</div>}

        {/* Overview + download panel */}
        <section aria-label="Software overview and download" className="grid items-start gap-8 lg:grid-cols-12">
          <div className="flex flex-col gap-6 lg:col-span-8">
            <div className="flex items-start gap-4">
              <ResourceLogo r={r} size={68} className="rounded-2xl" />
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">{r.name}</h1>
                  <span className={cn('inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold', verified ? 'bg-ok/10 text-ok' : 'bg-accent/10 text-accent')}>
                    <BadgeCheck className="h-3.5 w-3.5" />{verified ? 'Links verified' : 'Official source'}
                  </span>
                </div>
                <p className="mt-1.5 text-sm text-muted">
                  By <span className="font-semibold text-fg">{hostOf(r.website_url)}</span> · {r.category_name} · <span className="font-mono tabular-nums">{number(r.views)} views</span>
                </p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {r.is_editors_choice && <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-amber-600"><Award className="h-3 w-3" />Editor’s pick</span>}
                  {r.is_trending && <span className="inline-flex items-center gap-1 rounded-full bg-orange-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-orange-600"><Flame className="h-3 w-3" />Trending</span>}
                  {r.is_featured && <span className="inline-flex items-center gap-1 rounded-full bg-accent/10 px-2.5 py-0.5 text-[11px] font-semibold text-accent"><Star className="h-3 w-3" />Featured</span>}
                </div>
              </div>
            </div>

            <p className="max-w-prose text-lg leading-relaxed text-muted text-pretty">{r.short_description}</p>

            {!r.screenshots.length && r.brand_color ? (
              <BrandBanner r={r} />
            ) : images.length > 0 && (
              <div className="flex flex-col gap-3">
                <div className="relative overflow-hidden rounded-2xl border bg-elev">
                  <img src={images[shot]} alt={`${r.name} preview`} className="aspect-video w-full object-cover" />
                  {!r.screenshots.length && (
                    <div className="absolute inset-0 flex items-end bg-gradient-to-t from-black/75 via-black/10 to-transparent p-5">
                      <div className="flex items-center gap-3"><ResourceLogo r={r} size={44} /><div><div className="font-semibold text-white">{r.name}</div><div className="text-xs text-white/70">{r.category_name}</div></div></div>
                    </div>
                  )}
                </div>
                {images.length > 1 && (
                  <div className="grid grid-cols-4 gap-3">
                    {images.map((src, i) => (
                      <button key={src} onClick={() => setShot(i)} aria-label={`Show image ${i + 1}`} className={cn('overflow-hidden rounded-xl border-2 transition', i === shot ? 'border-accent' : 'border-transparent opacity-70 hover:opacity-100')}>
                        <img src={src} alt="" className="aspect-video w-full object-cover" />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Download & links action panel */}
          <aside aria-label="Download and official links" className="relative flex flex-col gap-5 overflow-hidden rounded-2xl border bg-surface p-6 shadow-ambient lg:sticky lg:top-24 lg:col-span-4">
            {r.brand_color && <span aria-hidden className="absolute inset-x-0 top-0 h-1" style={{ background: r.brand_color }} />}
            <div className="flex items-end justify-between gap-3">
              <div>
                <div className={cn('font-mono text-2xl tabular-nums', PRICING_META[r.pricing].text)}>{r.pricing === 'open-source' ? 'Free' : PRICING_META[r.pricing].label}</div>
                <div className="text-xs text-muted">{PRICE_NOTE[r.pricing]}</div>
              </div>
              {r.pricing === 'open-source' && <span className="rounded-full bg-ok/10 px-2.5 py-0.5 text-[11px] font-semibold text-ok">Open source</span>}
            </div>

            <div className="flex flex-col gap-2">
              <span className="text-xs font-semibold text-muted">Available on</span>
              <div className="grid grid-cols-3 gap-1 rounded-2xl bg-elev p-1">
                {PLATFORMS.map((p) => {
                  const on = r.platforms.includes(p);
                  return (
                    <span key={p} className={cn('flex items-center justify-center gap-1 rounded-xl px-2 py-1.5 text-xs font-medium', on ? 'bg-surface text-fg shadow-sm' : 'text-subtle line-through decoration-1')}>
                      {on && <Check className="h-3 w-3 text-ok" />}{PLATFORM_META[p].label}
                    </span>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-col gap-2.5">
              {r.download_url ? (
                <a href={goUrl(r.slug, 'download')} target="_blank" rel="noopener noreferrer nofollow" className="btn-primary h-12 w-full text-base"><Download className="h-4 w-4" />Download from official site</a>
              ) : (
                <a href={goUrl(r.slug)} target="_blank" rel="noopener noreferrer nofollow" className="btn-primary h-12 w-full text-base">Visit official website<ArrowUpRight className="h-4 w-4" /></a>
              )}
              {r.download_url && <a href={goUrl(r.slug)} target="_blank" rel="noopener noreferrer nofollow" className="btn-ghost h-11 w-full">Official website<ArrowUpRight className="h-4 w-4" /></a>}
              {r.docs_url && <a href={goUrl(r.slug, 'docs')} target="_blank" rel="noopener noreferrer nofollow" className="btn-ghost h-11 w-full"><BookOpen className="h-4 w-4" />Documentation</a>}
              <div className="grid grid-cols-4 gap-2">
                <FavoriteButton r={r} className="h-10 w-full rounded-full" />
                <button onClick={() => toggleCompare(r.slug, r.name)} aria-pressed={inCompare} title="Compare" aria-label="Compare" className={cn('grid h-10 place-items-center rounded-full border transition hover:bg-elev', inCompare && 'border-accent/60 bg-accent/10 text-accent')}><GitCompare className="h-4 w-4" /></button>
                <button onClick={() => setCollect(true)} title="Save to collection" aria-label="Save to collection" className="grid h-10 place-items-center rounded-full border hover:bg-elev"><FolderPlus className="h-4 w-4" /></button>
                <button onClick={share} title="Share" aria-label="Share" className="grid h-10 place-items-center rounded-full border hover:bg-elev"><Share2 className="h-4 w-4" /></button>
              </div>
            </div>

            <dl className="divide-y border-y text-sm">
              {([
                ['Category', <Link to={`/category/${r.category_slug}`} className="hover:text-accent">{r.category_name}</Link>],
                ...(r.subcategory_name ? [['Subcategory', <Link to={`/category/${r.category_slug}/${r.subcategory_slug}`} className="hover:text-accent">{r.subcategory_name}</Link>]] : []),
                ['Official domain', <span className="font-mono text-[13px]">{hostOf(official)}</span>],
                ...(r.brand_color ? [['Brand colour', <span className="inline-flex items-center gap-2 font-mono text-[13px] uppercase"><i className="h-3.5 w-3.5 rounded-full border" style={{ background: r.brand_color }} />{r.brand_color}</span>]] : []),
                ['Added', <span className="font-mono text-[13px] tabular-nums">{formatDate(r.created_at)}</span>],
                ['Visits via UDU', <span className="font-mono text-[13px] tabular-nums">{number(r.clicks)}</span>],
              ] as [string, React.ReactNode][]).map(([k, v]) => (
                <div key={k} className="flex items-center justify-between gap-4 py-2.5"><dt className="text-muted">{k}</dt><dd className="min-w-0 truncate text-right font-medium">{v}</dd></div>
              ))}
            </dl>

            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-xs font-semibold">
                  {verified ? <CheckCircle2 className="h-3.5 w-3.5 text-ok" /> : r.link_status === 'broken' ? <CircleAlert className="h-3.5 w-3.5 text-danger" /> : <CircleHelp className="h-3.5 w-3.5 text-subtle" />}
                  {r.download_url ? 'Official download URL' : 'Official URL'}
                </span>
                <button type="button" onClick={copyOfficial} className="inline-flex items-center gap-1 text-xs font-semibold text-accent hover:underline">{copied ? <><Check className="h-3 w-3" />Copied</> : <><Copy className="h-3 w-3" />Copy link</>}</button>
              </div>
              <code className="block break-all rounded-xl bg-elev px-3 py-2 font-mono text-[11px] leading-relaxed text-muted">{official}</code>
              <p className="text-[11px] text-subtle">
                {r.last_verified_at ? `Checked ${timeAgo(r.last_verified_at)} — ${r.link_status === 'ok' ? 'responding normally' : r.link_status_detail}` : 'Sourced by our editors; automated check pending.'}
              </p>
              <button onClick={() => setReport(true)} className="mt-1 inline-flex w-fit items-center gap-1.5 text-xs font-semibold text-muted hover:text-danger"><Flag className="h-3.5 w-3.5" />Report a broken link</button>
            </div>
            {isStaff && <Link to={`/admin/resources/${r.id}`} className="btn-ghost h-10 w-full">Edit in admin</Link>}
          </aside>
        </section>

        {isGame && stores.length > 0 && <GameWhereToGet r={r} stores={stores} />}

        {/* Detail tabs */}
        <section aria-label="Detailed information" className="rounded-2xl border bg-surface shadow-ambient">
          <div role="tablist" aria-label="Resource sections" className="flex gap-1 overflow-x-auto border-b px-4 scrollbar-none">
            {tabs.map(([id, label]) => (
              <button key={id} role="tab" aria-selected={tab === id} onClick={() => setTab(id)}
                className={cn('-mb-px whitespace-nowrap border-b-2 px-4 py-3.5 text-sm font-semibold transition duration-150', tab === id ? 'border-accent text-accent' : 'border-transparent text-muted hover:text-fg')}>{label}</button>
            ))}
          </div>
          <div className="p-6" role="tabpanel">
            {tab === 'overview' && (
              <div className="grid gap-8 lg:grid-cols-12">
                <div className="lg:col-span-7">
                  <h2 className="font-display text-xl font-semibold">About {r.name}</h2>
                  <p className="mt-3 whitespace-pre-line leading-relaxed text-muted">{r.overview || r.short_description}</p>
                  <ul className="mt-5 grid gap-2.5 text-sm sm:grid-cols-2">
                    {[
                      `Runs on ${r.platforms.map((p) => PLATFORM_META[p].label).join(', ') || 'multiple platforms'}`,
                      PRICE_NOTE[r.pricing],
                      r.download_url ? 'Official download page linked' : 'Official website linked',
                      r.docs_url ? 'Official documentation available' : `Listed in ${r.subcategory_name || r.category_name}`,
                    ].map((t) => <li key={t} className="flex items-start gap-2"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-ok" />{t}</li>)}
                  </ul>
                </div>
                <div className="lg:col-span-5">
                  <div className="rounded-2xl border border-ok/25 bg-ok/5 p-5 text-sm">
                    <div className="flex items-center gap-2 font-semibold"><ShieldCheck className="h-4 w-4 text-ok" />Safe download notice</div>
                    <p className="mt-2 leading-relaxed text-muted">We’re a directory — we never host software or game files. The buttons open the publisher’s own site ({hostOf(r.website_url)}). Always confirm the domain before installing anything.</p>
                  </div>
                </div>
              </div>
            )}
            {tab === 'alternatives' && (
              r.alternatives.length ? (
                <>
                  <div className="mb-5 flex items-end justify-between">
                    <h2 className="font-display text-xl font-semibold">Alternatives to {r.name}</h2>
                    <Link to={`/explore?mode=smart&q=${encodeURIComponent(`alternatives to ${r.name}`)}`} className="text-sm font-semibold text-accent">More →</Link>
                  </div>
                  <div className="grid items-stretch gap-6 md:grid-cols-2 xl:grid-cols-3">{r.alternatives.map((a) => <ResourceCard key={a.id} r={a} />)}</div>
                </>
              ) : <EmptyState title="No alternatives listed yet" />
            )}
            {tab === 'details' && (
              <div className="grid gap-8 md:grid-cols-2">
                <div>
                  <h3 className="text-sm font-semibold">Tags</h3>
                  <div className="mt-3 flex flex-wrap gap-2">{r.tags.length ? r.tags.map((t) => <Link key={t} to={`/explore?q=${encodeURIComponent(t)}`} className="chip"><Tag className="h-3 w-3" />{t}</Link>) : <span className="text-sm text-muted">No tags yet.</span>}</div>
                </div>
                <div>
                  <h3 className="text-sm font-semibold">Also listed in</h3>
                  <ul className="mt-3 space-y-2 text-sm">
                    <li><Link to={`/category/${r.category_slug}${r.subcategory_slug ? `/${r.subcategory_slug}` : ''}`} className="hover:text-accent">{r.subcategory_name || r.category_name} <span className="text-subtle">· {r.category_name} (primary)</span></Link></li>
                    {r.also_in_subcategories.map((s) => <li key={s.category_slug + s.slug}><Link to={`/category/${s.category_slug}/${s.slug}`} className="hover:text-accent">{s.name} <span className="text-subtle">· {s.category_name}</span></Link></li>)}
                  </ul>
                </div>
              </div>
            )}
          </div>
        </section>

        <RecentlyViewed exclude={r.slug} />
      </div>

      <ReportDialog r={r} open={report} onClose={() => setReport(false)} />
      <AddToCollectionDialog r={r} open={collect} onClose={() => setCollect(false)} />
    </>
  );
}

/** Brand-themed banner (e.g. Kali Linux in Kali blue) shown when a resource has no screenshots of its own. */
function BrandBanner({ r }: { r: ResourceDetail }) {
  const c = r.brand_color as string;
  return (
    <div className="relative isolate overflow-hidden rounded-2xl border" style={{ background: `linear-gradient(135deg, ${c} 0%, color-mix(in srgb, ${c} 55%, #0b0b12) 100%)` }}>
      <div aria-hidden className="absolute inset-0 -z-10 opacity-25" style={{ backgroundImage: 'radial-gradient(rgba(255,255,255,.55) 1px, transparent 1px)', backgroundSize: '18px 18px' }} />
      <div aria-hidden className="absolute -right-16 -top-16 -z-10 h-64 w-64 rounded-full bg-white/15 blur-3xl" />
      <div className="flex aspect-[21/9] items-center gap-5 p-6 sm:gap-8 sm:p-10">
        <div className="grid h-20 w-20 shrink-0 place-items-center rounded-3xl bg-white shadow-2xl sm:h-28 sm:w-28">
          {r.logo_url && <img src={r.logo_url} alt={`${r.name} logo`} className="h-[64%] w-[64%] object-contain" />}
        </div>
        <div className="min-w-0 text-white">
          <div className="font-mono text-[11px] uppercase tracking-[0.2em] text-white/70">{r.category_name}</div>
          <div className="mt-1 font-display text-2xl font-bold leading-tight sm:text-4xl">{r.name}</div>
          <div className="mt-2 line-clamp-2 max-w-md text-sm text-white/80">{r.short_description}</div>
        </div>
      </div>
    </div>
  );
}

/** "Where to get this game": official stores and authorised third-party sellers (from Settings → Game stores). */
function GameWhereToGet({ r, stores }: { r: ResourceDetail; stores: import('@/lib/types').GameStore[] }) {
  const groups = [
    ['Official stores', 'First-party storefronts', stores.filter((s) => s.type === 'official')],
    ['Authorised third-party sellers', 'Legitimate keys, often discounted', stores.filter((s) => s.type === 'reseller')],
  ] as const;
  return (
    <section aria-label="Where to get this game" className="rounded-2xl border bg-surface p-6 shadow-ambient">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-semibold">Where to get {r.name}</h2>
          <p className="text-sm text-muted">Safe sources only — never cracked or repacked setups.</p>
        </div>
        <Link to="/game-setups" className="text-sm font-semibold text-accent hover:underline">All game setups →</Link>
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        {groups.map(([title, sub, list]) => list.length > 0 && (
          <div key={title}>
            <div className="mb-2 flex items-baseline justify-between"><h3 className="text-sm font-semibold">{title}</h3><span className="text-xs text-subtle">{sub}</span></div>
            <StoreButtons slug={r.slug} stores={list} />
          </div>
        ))}
      </div>
    </section>
  );
}
