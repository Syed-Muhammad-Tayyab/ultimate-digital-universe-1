import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft } from 'lucide-react';
import { api } from '@/lib/api';
import type { Category, Subcategory } from '@/lib/types';
import { Seo } from '@/components/ui/Seo';
import { ResourceBrowser, SideNav } from '@/components/resource/ResourceBrowser';
import { CatalogBanner } from './CategoryPage';
import NotFound from './NotFound';

export default function SubcategoryPage() {
  const { slug, sub } = useParams();
  const { data, isLoading, isError } = useQuery({ queryKey: ['subcategory', slug, sub], queryFn: () => api.get<Subcategory>(`categories/${slug}/${sub}`), retry: false });
  const { data: cat } = useQuery({ queryKey: ['category', slug], queryFn: () => api.get<Category>(`categories/${slug}`) });
  if (isError) return <NotFound />;
  return (
    <>
      <Seo title={data ? `${data.name} — ${data.category_name}` : undefined} description={data?.description || `Official links for the best ${data?.name || ''} resources.`} image={data?.category_image} />
      <div className="container space-y-8 py-8">
        <nav className="flex flex-wrap items-center gap-2 text-sm text-muted" aria-label="Breadcrumb">
          <Link to={`/category/${slug}`} className="inline-flex items-center gap-1 font-semibold text-accent hover:underline"><ArrowLeft className="h-4 w-4" />{data?.category_name || 'Back'}</Link>
          <span>/</span><span className="text-fg">{data?.name || '…'}</span>
        </nav>
        {isLoading || !data ? <div className="skeleton h-72 rounded-2xl" /> : (
          <CatalogBanner icon={data.category_icon} color={data.category_color} eyebrow={data.category_name} title={data.name}
            text={data.description || `${data.resource_count} hand-picked resource${data.resource_count === 1 ? '' : 's'} for ${data.name.toLowerCase()}, each linked to its official source.`}
            image={data.category_image} stats={[['resources', data.resource_count], ['in this category', cat?.resource_count ?? '—']]} />
        )}
        {slug && sub && (
          <ResourceBrowser category={slug} subcategory={sub} title={data?.name || 'Browse software'}
            nav={<SideNav title="Subcategory" items={[
              { key: 'all', label: `All ${data?.category_name?.split(' & ')[0] || ''}`, count: cat?.resource_count, to: `/category/${slug}` },
              ...(cat?.subcategories || []).map((s) => ({ key: s.slug, label: s.name, count: s.resource_count, active: s.slug === sub, to: `/category/${slug}/${s.slug}` })),
            ]} />}
            emptyAction={<Link to="/submit" className="btn-primary">Suggest one for {data?.name}</Link>} />
        )}
      </div>
    </>
  );
}
