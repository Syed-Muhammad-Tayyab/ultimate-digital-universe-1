import { useQuery } from '@tanstack/react-query';
import { History } from 'lucide-react';
import { api } from '@/lib/api';
import type { Resource } from '@/lib/types';
import { useLibrary } from '@/context/library';
import { ResourceCard } from './ResourceCard';

/** Recently viewed resources, remembered on this device for every visitor. */
export function RecentlyViewed({ className, limit = 10, exclude }: { className?: string; limit?: number; exclude?: string }) {
  const { recent, clearRecent } = useLibrary();
  const slugs = recent.filter((s) => s !== exclude).slice(0, limit);
  const { data } = useQuery({
    queryKey: ['recent-local', slugs],
    queryFn: () => api.get<Resource[]>(`resources/batch?slugs=${slugs.join(',')}`),
    enabled: slugs.length > 0,
    staleTime: 60_000,
  });
  if (!slugs.length || !data?.length) return null;
  return (
    <section className={className} aria-label="Recently viewed">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-muted"><History className="h-4 w-4" /> Recently viewed</h2>
        <button onClick={clearRecent} className="text-xs text-subtle hover:text-fg">Clear history</button>
      </div>
      <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-none">
        {data.map((r) => <div key={r.id} className="w-64 shrink-0"><ResourceCard r={r} variant="compact" /></div>)}
      </div>
    </section>
  );
}
