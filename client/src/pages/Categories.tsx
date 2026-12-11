import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search } from 'lucide-react';
import { useCategories } from '@/hooks/useCategories';
import { Seo } from '@/components/ui/Seo';
import { Reveal } from '@/components/ui/Reveal';
import { CategoryCard } from '@/components/resource/CategoryCard';
import { EmptyState } from '@/components/ui/primitives';

export default function Categories() {
  const { data, isLoading } = useCategories();
  const [q, setQ] = useState('');
  const list = useMemo(() => {
    const t = q.toLowerCase().trim();
    if (!t) return data || [];
    return (data || []).filter((c) => c.name.toLowerCase().includes(t) || c.subcategories.some((s) => s.name.toLowerCase().includes(t)));
  }, [data, q]);
  const total = data?.reduce((n, c) => n + c.subcategories.length, 0) || 0;

  return (
    <>
      <Seo title="All categories" description="Browse every category and subcategory in the Ultimate Digital Universe directory." />
      <section className="relative overflow-hidden border-b">
        <div className="grid-bg absolute inset-0 opacity-50" />
        <div className="container relative py-16">
          <div className="eyebrow mb-3">Directory map</div>
          <h1 className="text-4xl font-semibold sm:text-6xl">All <span className="text-gradient">categories</span></h1>
          <p className="mt-4 max-w-2xl text-muted">{data?.length ?? 20} categories and {total} subcategories — every corner of the digital universe, organised.</p>
          <label className="glass mt-8 flex h-12 max-w-md items-center gap-3 rounded-xl px-4">
            <Search className="h-4 w-4 text-muted" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Filter categories or subcategories…" className="h-full flex-1 bg-transparent text-sm outline-none" aria-label="Filter categories" />
          </label>
        </div>
      </section>
      <div className="container space-y-6 py-12">
        {isLoading ? <div className="grid gap-4 md:grid-cols-2">{Array.from({ length: 6 }).map((_, i) => <div key={i} className="skeleton h-64 rounded-3xl" />)}</div>
          : !list.length ? <EmptyState title="No categories match" text="Try a different keyword." />
          : list.map((c, i) => (
            <Reveal key={c.id}>
              <div className="grid gap-6 rounded-3xl border bg-surface/40 p-4 md:grid-cols-[minmax(0,380px)_1fr] md:p-5">
                <CategoryCard c={c} index={(data || []).indexOf(c) >= 0 ? (data || []).indexOf(c) : i} large />
                <div className="flex flex-col p-1 md:py-3">
                  <p className="text-sm leading-relaxed text-muted">{c.description}</p>
                  <div className="mt-5 flex flex-wrap gap-2">
                    {c.subcategories.map((s) => (
                      <Link key={s.id} to={`/category/${c.slug}/${s.slug}`} className="chip">{s.name}</Link>
                    ))}
                  </div>
                  <Link to={`/category/${c.slug}`} className="mt-auto pt-5 text-sm font-semibold text-accent">Open {c.name} →</Link>
                </div>
              </div>
            </Reveal>
          ))}
      </div>
    </>
  );
}
