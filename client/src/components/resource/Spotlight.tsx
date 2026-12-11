import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowRight, BadgeCheck } from 'lucide-react';
import { api, qs } from '@/lib/api';
import type { Paged, Resource } from '@/lib/types';
import { goUrl, hostOf, PLATFORM_META, PRICING_META } from '@/lib/utils';
import { ResourceLogo } from './bits';

/** Stitch “spotlight banner”: editor's pick on the left (7/12), visual on the right (5/12). Rotates daily. */
export function Spotlight({ category, label = 'Editor’s pick' }: { category?: string; label?: string }) {
  const { data } = useQuery({
    queryKey: ['spotlight', category],
    queryFn: () => api.get<Paged<Resource>>(`resources${qs({ category, editors: true, limit: 12 })}`)
      .then(async (r) => (r.items.length ? r : api.get<Paged<Resource>>(`resources${qs({ category, featured: true, limit: 12 })}`))),
    staleTime: 10 * 60_000,
  });
  const all = data?.items || [];
  const primary = category ? all.filter((x) => x.category_slug === category) : all;
  const items = primary.length ? primary : all;
  if (!items.length) return <div className="skeleton h-64 rounded-2xl" />;
  const r = items[Math.floor(Date.now() / 864e5) % items.length];
  const image = r.screenshots[0] || r.category_image;

  return (
    <section aria-label="Featured software spotlight" className="grid items-center gap-6 rounded-2xl border bg-surface p-6 shadow-ambient lg:grid-cols-12">
      <div className="flex flex-col gap-4 lg:col-span-7">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1 rounded-full bg-ok/10 px-2.5 py-0.5 text-[11px] font-semibold text-ok"><BadgeCheck className="h-3.5 w-3.5" />{label} · {new Date().getFullYear()}</span>
          <span className="font-mono text-[11px] text-muted">{r.platforms.map((p) => PLATFORM_META[p].short).join(' / ')} · {hostOf(r.website_url)}</span>
        </div>
        <div className="flex items-center gap-4">
          <ResourceLogo r={r} size={56} />
          <h2 className="font-display text-3xl font-bold tracking-tight text-balance">{r.name}</h2>
        </div>
        <p className="max-w-prose text-base leading-relaxed text-muted text-pretty">{r.short_description}</p>
        <div className="flex flex-wrap items-center gap-4 pt-1">
          <Link to={`/resource/${r.slug}`} className="btn-primary h-11 px-6"><ArrowRight className="h-4 w-4" /> Explore &amp; download</Link>
          <a href={goUrl(r.slug)} target="_blank" rel="noopener noreferrer nofollow" className="text-sm font-semibold text-accent hover:underline">Official website ↗</a>
          <span className="font-mono text-[13px] tabular-nums text-muted">{PRICING_META[r.pricing].label}{r.download_url ? ' · official download' : ''}</span>
        </div>
      </div>
      <div className="lg:col-span-5">
        {image ? <img src={image.replace('w=1600', 'w=900')} alt={`${r.name} — ${r.category_name}`} className="h-56 w-full rounded-xl border object-cover" loading="lazy" />
          : <div className="h-56 rounded-xl bg-gradient-to-br from-accent/20 to-accent3/20" />}
      </div>
    </section>
  );
}
