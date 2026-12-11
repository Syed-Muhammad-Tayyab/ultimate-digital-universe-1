import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft } from 'lucide-react';
import { api } from '@/lib/api';
import type { Category } from '@/lib/types';
import { CategoryIcon } from '@/lib/icons';
import { Seo } from '@/components/ui/Seo';
import { ResourceBrowser, SideNav } from '@/components/resource/ResourceBrowser';
import { Spotlight } from '@/components/resource/Spotlight';
import NotFound from './NotFound';

const HUBS: Record<string, { title: string; kicker: string }> = {
  'gaming-entertainment': { title: 'Gaming hub', kicker: 'Launchers, legends and emulators' },
  'ai-tools-artificial-intelligence': { title: 'AI tools hub', kicker: 'Assistants, generators and copilots' },
  'cybersecurity-ethical-hacking': { title: 'Cybersecurity hub', kicker: 'Red team, blue team, forensics' },
};

/** Shared Stitch-style banner for category and subcategory pages: identity left (7/12), cover right (5/12). */
export function CatalogBanner({ icon, color, eyebrow, title, text, stats, image, credit, children }: {
  icon?: string; color?: string; eyebrow?: string; title: string; text?: string | null; stats: [string, number | string][];
  image?: string | null; credit?: string | null; children?: React.ReactNode;
}) {
  return (
    <section className="grid items-center gap-6 rounded-2xl border bg-surface p-6 shadow-ambient lg:grid-cols-12">
      <div className="flex flex-col gap-4 lg:col-span-7">
        <div className="flex items-center gap-3">
          <span className="grid h-12 w-12 place-items-center rounded-xl" style={{ background: `${color || '#8b5cf6'}1f` }}>
            <CategoryIcon name={icon} className="h-6 w-6" style={{ color }} />
          </span>
          {eyebrow && <span className="rounded-full bg-accent/10 px-2.5 py-0.5 text-[11px] font-semibold text-accent">{eyebrow}</span>}
        </div>
        <h1 className="font-display text-3xl font-bold tracking-tight sm:text-4xl text-balance">{title}</h1>
        {text && <p className="max-w-prose text-base leading-relaxed text-muted text-pretty">{text}</p>}
        <dl className="flex flex-wrap gap-6 pt-1">
          {stats.map(([k, v]) => <div key={k}><dd className="font-mono text-xl tabular-nums">{v}</dd><dt className="text-xs text-muted">{k}</dt></div>)}
        </dl>
        {children}
      </div>
      <div className="lg:col-span-5">
        {image ? <figure><img src={image.replace('w=1600', 'w=900')} alt="" className="h-56 w-full rounded-xl border object-cover" />{credit && <figcaption className="mt-1.5 text-[10px] text-subtle">Photo: {credit}</figcaption>}</figure>
          : <div className="h-56 rounded-xl bg-gradient-to-br from-accent/20 to-accent3/20" />}
      </div>
    </section>
  );
}

export default function CategoryPage({ slug: fixedSlug }: { slug?: string }) {
  const params = useParams();
  const slug = fixedSlug || params.slug!;
  const { data: cat, isLoading, isError } = useQuery({ queryKey: ['category', slug], queryFn: () => api.get<Category>(`categories/${slug}`), retry: false });
  const hub = HUBS[slug];
  if (isError) return <NotFound />;

  return (
    <>
      <Seo title={cat?.seo_title || cat?.name} description={cat?.seo_description || cat?.tagline || undefined} image={cat?.image_url} />
      <div className="container space-y-8 py-8">
        <nav className="flex items-center gap-2 text-sm text-muted" aria-label="Breadcrumb">
          <Link to="/categories" className="inline-flex items-center gap-1 font-semibold text-accent hover:underline"><ArrowLeft className="h-4 w-4" />Categories</Link>
          <span>/</span><span className="text-fg">{cat?.name || '…'}</span>
        </nav>
        {isLoading || !cat ? <div className="skeleton h-72 rounded-2xl" /> : (
          <CatalogBanner icon={cat.icon} color={cat.color} eyebrow={hub?.kicker} title={hub?.title || cat.name} text={cat.description || cat.tagline}
            image={cat.image_url} credit={cat.image_credit} stats={[['resources', cat.resource_count], ['subcategories', cat.subcategories.length]]}>
            <div className="flex flex-wrap gap-2">
              {cat.subcategories.slice(0, 6).map((s) => <Link key={s.id} to={`/category/${cat.slug}/${s.slug}`} className="chip">{s.name}</Link>)}
              {cat.subcategories.length > 6 && <span className="chip">+{cat.subcategories.length - 6} more</span>}
            </div>
          </CatalogBanner>
        )}
        {hub && <Spotlight category={slug} label={`${hub.title.replace(' hub', '')} pick`} />}
        {cat && (
          <ResourceBrowser category={cat.slug} title={`All ${cat.name.split(' & ')[0].toLowerCase()}`}
            nav={<SideNav title="Subcategory" items={[
              { key: 'all', label: `All ${cat.name.split(' & ')[0]}`, count: cat.resource_count, active: true, to: `/category/${cat.slug}` },
              ...cat.subcategories.map((s) => ({ key: s.slug, label: s.name, count: s.resource_count, to: `/category/${cat.slug}/${s.slug}` })),
            ]} />}
            emptyAction={<Link to="/submit" className="btn-primary">Suggest a resource</Link>} />
        )}
      </div>
    </>
  );
}
