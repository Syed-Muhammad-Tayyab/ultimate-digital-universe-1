import { Link } from 'react-router-dom';
import { ArrowUpRight, Award, Download, Flame, GitCompare } from 'lucide-react';
import type { Resource } from '@/lib/types';
import { cn, goUrl, PLATFORM_META, PRICING_META } from '@/lib/utils';
import { useLibrary } from '@/context/library';
import { FavoriteButton, PricingBadge, ResourceLogo } from './bits';

const DESKTOP = ['windows', 'macos', 'linux'] as const;

/** Text pills for platforms; collapses Windows+macOS+Linux into “All desktop”. */
export function PlatformPills({ r, max = 3 }: { r: Pick<Resource, 'platforms'>; max?: number }) {
  const all = DESKTOP.every((p) => r.platforms.includes(p));
  const list = all ? ['All desktop', ...r.platforms.filter((p) => !DESKTOP.includes(p as never)).map((p) => PLATFORM_META[p].short)]
    : r.platforms.map((p) => PLATFORM_META[p].short);
  return (
    <>
      {list.slice(0, max).map((p) => <span key={p} className="pill">{p}</span>)}
      {list.length > max && <span className="pill">+{list.length - max}</span>}
    </>
  );
}

export function ResourceCard({ r, variant = 'grid' }: { r: Resource; variant?: 'grid' | 'row' | 'compact' }) {
  const { compare, toggleCompare } = useLibrary();
  const inCompare = compare.includes(r.slug);

  if (variant === 'compact') {
    return (
      <Link to={`/resource/${r.slug}`} className="group flex items-center gap-3 rounded-2xl border bg-surface p-3 transition duration-200 hover:border-accent/50">
        <ResourceLogo r={r} size={40} />
        <div className="min-w-0 flex-1">
          <div className="truncate font-semibold">{r.name}</div>
          <div className="truncate text-xs text-muted">{r.subcategory_name || r.category_name}</div>
        </div>
        <PricingBadge pricing={r.pricing} />
      </Link>
    );
  }

  if (variant === 'row') {
    return (
      <div className="group relative flex items-center gap-4 rounded-2xl border bg-surface p-4 transition duration-200 hover:border-accent/50">
        <ResourceLogo r={r} size={48} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <Link to={`/resource/${r.slug}`} className="font-semibold after:absolute after:inset-0">{r.name}</Link>
            {r.created_at && Date.now() - new Date(r.created_at).getTime() < 14 * 864e5 && <span className="rounded-full bg-accent/10 px-2 py-0.5 text-[10px] font-bold uppercase text-accent">New</span>}
          </div>
          <p className="mt-0.5 line-clamp-1 text-sm text-muted">{r.short_description}</p>
        </div>
        <div className="hidden items-center gap-1.5 md:flex"><PlatformPills r={r} max={2} /></div>
        <span className={cn('hidden w-24 text-right font-mono text-[13px] sm:block', PRICING_META[r.pricing].text)}>{PRICING_META[r.pricing].label}</span>
        <a href={goUrl(r.slug, r.download_url ? 'download' : 'website')} target="_blank" rel="noopener noreferrer nofollow" className="btn-primary relative z-10 h-9 px-4 text-xs">
          {r.download_url ? 'Download' : 'Visit'}
        </a>
      </div>
    );
  }

  return (
    <article className="group relative flex h-full flex-col justify-between gap-4 rounded-2xl border bg-surface p-5 shadow-ambient transition duration-200 ease-enter hover:border-accent/50 hover:shadow-lift">
      <div className="flex flex-col gap-3">
        <header className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <ResourceLogo r={r} size={48} />
            <div className="min-w-0">
              <h3 className="flex items-start gap-1.5 font-semibold leading-snug">
                <Link to={`/resource/${r.slug}`} className="line-clamp-2 transition hover:text-accent">{r.name}</Link>
                {r.is_editors_choice && <Award className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" aria-label="Editor's choice" />}
                {r.is_trending && <Flame className="mt-0.5 h-3.5 w-3.5 shrink-0 text-orange-600" aria-label="Trending" />}
              </h3>
              <p className="truncate text-xs text-muted">{r.subcategory_name || r.category_name}</p>
            </div>
          </div>
          <FavoriteButton r={r} className="h-8 w-8 rounded-full" />
        </header>
        <p className="line-clamp-2 text-sm leading-relaxed text-muted">{r.short_description}</p>
        <div className="flex flex-wrap items-center gap-1.5">
          {(r.pricing === 'open-source' || r.pricing === 'freemium') && <PricingBadge pricing={r.pricing} />}
          <PlatformPills r={r} />
        </div>
      </div>
      <footer className="flex items-center justify-between gap-3 border-t pt-3">
        <span className={cn('font-mono text-[13px] tabular-nums', PRICING_META[r.pricing].text)}>{r.pricing === 'open-source' ? 'Free' : PRICING_META[r.pricing].label}</span>
        <div className="flex items-center gap-1.5">
          <button onClick={() => toggleCompare(r.slug, r.name)} aria-pressed={inCompare} aria-label={`Compare ${r.name}`} title="Compare"
            className={cn('grid h-9 w-9 place-items-center rounded-full border transition hover:bg-elev', inCompare && 'border-accent/60 bg-accent/10 text-accent')}>
            <GitCompare className="h-4 w-4" />
          </button>
          {r.download_url ? (
            <a href={goUrl(r.slug, 'download')} target="_blank" rel="noopener noreferrer nofollow" className="btn-primary h-9 px-4 text-xs"><Download className="h-3.5 w-3.5" />Download</a>
          ) : (
            <a href={goUrl(r.slug)} target="_blank" rel="noopener noreferrer nofollow" className="btn-primary h-9 px-4 text-xs">Visit site<ArrowUpRight className="h-3.5 w-3.5" /></a>
          )}
        </div>
      </footer>
    </article>
  );
}

export function ResourceGridSkeleton({ count = 8, cols = 'sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4' }: { count?: number; cols?: string }) {
  return (
    <div className={cn('grid gap-6', cols)}>
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="rounded-2xl border bg-surface p-5">
          <div className="flex gap-3"><div className="skeleton h-12 w-12 rounded-xl" /><div className="flex-1 space-y-2"><div className="skeleton h-4 w-2/3" /><div className="skeleton h-3 w-1/3" /></div></div>
          <div className="skeleton mt-4 h-3 w-full" />
          <div className="skeleton mt-2 h-3 w-4/5" />
          <div className="mt-6 flex justify-between border-t pt-3"><div className="skeleton h-5 w-12" /><div className="skeleton h-9 w-24 rounded-full" /></div>
        </div>
      ))}
    </div>
  );
}
