import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { CategoryIcon } from '@/lib/icons';
import type { Category } from '@/lib/types';
import { cn } from '@/lib/utils';

export function CategoryCard({ c, index = 0, large }: { c: Pick<Category, 'name' | 'slug' | 'icon' | 'color' | 'image_url' | 'tagline' | 'resource_count'> & { subcategory_count?: number }; index?: number; large?: boolean }) {
  return (
    <Link to={`/category/${c.slug}`}
      className={cn('group relative isolate flex h-full flex-col justify-end overflow-hidden rounded-3xl border p-5 transition duration-500 hover:-translate-y-1', large ? 'min-h-[280px]' : 'min-h-[200px]')}>
      {c.image_url && (
        <img src={c.image_url.replace('w=1600', 'w=800')} alt="" loading="lazy"
          className="absolute inset-0 -z-20 h-full w-full object-cover opacity-90 transition duration-700 group-hover:scale-110" />
      )}
      <div className="absolute inset-0 -z-10" style={{ background: `linear-gradient(180deg, rgb(12 8 4 / .10) 0%, rgb(12 8 4 / .86) 80%), radial-gradient(80% 60% at 0% 0%, ${c.color}40, transparent)` }} />
      <div className="absolute left-5 top-5 grid h-12 w-12 place-items-center rounded-2xl border border-white/10 backdrop-blur-md"
        style={{ background: `${c.color}22`, boxShadow: `0 10px 30px -10px ${c.color}` }}>
        <CategoryIcon name={c.icon} className="h-6 w-6" style={{ color: c.color }} />
      </div>
      <span className="absolute right-5 top-5 font-mono text-xs text-white/50">{String(index + 1).padStart(2, '0')}</span>
      <div className="flex items-end justify-between gap-3">
        <div>
          <h3 className="text-lg font-semibold leading-tight text-white">{c.name}</h3>
          {large && c.tagline && <p className="mt-1.5 line-clamp-2 text-sm text-white/70">{c.tagline}</p>}
          <p className="mt-2 text-xs text-white/60">{c.resource_count} resources{c.subcategory_count ? ` · ${c.subcategory_count} subcategories` : ''}</p>
        </div>
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-white/15 bg-white/5 text-white transition group-hover:rotate-45 group-hover:bg-white group-hover:text-black">
          <ArrowUpRight className="h-4 w-4" />
        </span>
      </div>
    </Link>
  );
}
