import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowUpRight, Check, GitCompare, Minus, X, Download } from 'lucide-react';
import { api } from '@/lib/api';
import type { Resource } from '@/lib/types';
import { goUrl, hostOf, number, PLATFORM_META, PLATFORMS } from '@/lib/utils';
import { useLibrary } from '@/context/library';
import { Seo } from '@/components/ui/Seo';
import { EmptyState } from '@/components/ui/primitives';
import { PricingBadge, ResourceLogo } from '@/components/resource/bits';
import { SearchBox } from '@/components/layout/SearchBox';

export default function Compare() {
  const { compare, toggleCompare, clearCompare } = useLibrary();
  const { data, isLoading } = useQuery({
    queryKey: ['compare', compare],
    queryFn: () => api.get<Resource[]>(`resources/compare?slugs=${compare.join(',')}`),
    enabled: compare.length > 0,
  });
  const items = data || [];

  return (
    <>
      <Seo title="Compare software" description="Compare pricing, platforms and features of software side by side." />
      <div className="container py-14">
        <div className="eyebrow mb-3"><GitCompare className="h-3.5 w-3.5" /> Compare</div>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h1 className="text-4xl font-semibold sm:text-5xl">Side by side</h1>
          {compare.length > 0 && <button onClick={clearCompare} className="btn-ghost">Clear all</button>}
        </div>
        <p className="mt-3 text-muted">Add up to four resources using the compare button on any card.</p>

        {!compare.length ? (
          <div className="mt-10"><EmptyState icon={<GitCompare className="h-7 w-7" />} title="Nothing to compare yet" text="Search for a tool, open it, and press the compare icon." action={<div className="w-[min(90vw,520px)] text-left"><SearchBox /></div>} /></div>
        ) : isLoading ? <div className="skeleton mt-10 h-96 rounded-3xl" /> : (
          <div className="mt-10 overflow-x-auto rounded-3xl border">
            <table className="w-full min-w-[720px] border-collapse text-sm">
              <thead>
                <tr className="bg-surface/60">
                  <th className="w-44 p-4 text-left text-xs font-semibold uppercase tracking-wider text-muted">Resource</th>
                  {items.map((r) => (
                    <th key={r.id} className="p-4 text-left align-top">
                      <div className="flex items-start justify-between gap-2">
                        <Link to={`/resource/${r.slug}`} className="flex items-center gap-3"><ResourceLogo r={r} size={44} /><span className="font-semibold">{r.name}</span></Link>
                        <button onClick={() => toggleCompare(r.slug)} aria-label={`Remove ${r.name}`} className="text-subtle hover:text-danger"><X className="h-4 w-4" /></button>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y">
                <Tr label="Summary">{items.map((r) => <td key={r.id} className="p-4 text-muted">{r.short_description}</td>)}</Tr>
                <Tr label="Pricing">{items.map((r) => <td key={r.id} className="p-4"><PricingBadge pricing={r.pricing} /></td>)}</Tr>
                <Tr label="Category">{items.map((r) => <td key={r.id} className="p-4">{r.category_name}<div className="text-xs text-subtle">{r.subcategory_name}</div></td>)}</Tr>
                {PLATFORMS.map((p) => (
                  <Tr key={p} label={PLATFORM_META[p].label}>
                    {items.map((r) => <td key={r.id} className="p-4">{r.platforms.includes(p) ? <Check className="h-4 w-4 text-ok" /> : <Minus className="h-4 w-4 text-subtle" />}</td>)}
                  </Tr>
                ))}
                <Tr label="Official download">{items.map((r) => <td key={r.id} className="p-4">{r.download_url ? <a className="inline-flex items-center gap-1 text-accent" href={goUrl(r.slug, 'download')} target="_blank" rel="noopener noreferrer nofollow"><Download className="h-3.5 w-3.5" />{hostOf(r.download_url)}</a> : <span className="text-subtle">Website only</span>}</td>)}</Tr>
                <Tr label="Documentation">{items.map((r) => <td key={r.id} className="p-4">{r.docs_url ? <Check className="h-4 w-4 text-ok" /> : <Minus className="h-4 w-4 text-subtle" />}</td>)}</Tr>
                <Tr label="Visits via UDU">{items.map((r) => <td key={r.id} className="p-4">{number(r.clicks)}</td>)}</Tr>
                <Tr label="Tags">{items.map((r) => <td key={r.id} className="p-4 text-xs text-muted">{r.tags.join(', ')}</td>)}</Tr>
                <Tr label="">{items.map((r) => <td key={r.id} className="p-4"><a href={goUrl(r.slug)} target="_blank" rel="noopener noreferrer nofollow" className="btn-primary h-9">Visit <ArrowUpRight className="h-4 w-4" /></a></td>)}</Tr>
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}

function Tr({ label, children }: { label: string; children: React.ReactNode }) {
  return <tr className="align-top"><th scope="row" className="bg-surface/30 p-4 text-left text-xs font-semibold uppercase tracking-wider text-muted">{label}</th>{children}</tr>;
}
