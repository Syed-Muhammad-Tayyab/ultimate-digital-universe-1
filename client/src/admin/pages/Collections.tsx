import { Link } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { ExternalLink } from 'lucide-react';
import { api } from '@/lib/api';
import type { Collection } from '@/lib/types';
import { cn, timeAgo } from '@/lib/utils';
import { EmptyState, Spinner, Switch } from '@/components/ui/primitives';
import { PageHeader, Panel, td, th } from '../components/kit';

export default function AdminCollections() {
  const qc = useQueryClient();
  const { data, isLoading } = useQuery({ queryKey: ['admin', 'collections'], queryFn: () => api.get<Collection[]>('admin/collections') });
  const feature = useMutation({
    mutationFn: (c: Collection) => api.patch(`admin/collections/${c.id}`, { is_featured: !c.is_featured }),
    onSuccess: () => { toast.success('Collection updated'); qc.invalidateQueries({ queryKey: ['admin', 'collections'] }); qc.invalidateQueries({ queryKey: ['home'] }); qc.invalidateQueries({ queryKey: ['collections'] }); },
  });
  return (
    <>
      <PageHeader title="Featured collections" text="Public collections created by your team and community. Featured ones appear on the homepage." />
      <Panel pad={false}>
        {isLoading ? <div className="p-5"><Spinner /></div> : !data?.length ? <div className="p-5"><EmptyState title="No public collections yet" /></div> : (
          <div className="overflow-x-auto"><table className="w-full min-w-[640px] text-sm">
            <thead className="border-b"><tr><th className={th}>Collection</th><th className={th}>Owner</th><th className={th}>Items</th><th className={th}>Updated</th><th className={th}>Featured</th><th className={cn(th, 'text-right')}></th></tr></thead>
            <tbody className="divide-y">{data.map((c) => (
              <tr key={c.id} className="hover:bg-elev/40">
                <td className={td}><div className="flex items-center gap-3">{c.cover_url ? <img src={c.cover_url.replace('w=1600', 'w=200')} alt="" className="h-10 w-16 rounded-lg object-cover" /> : <span className="h-10 w-16 rounded-lg bg-gradient-to-br from-accent/40 to-accent3/30" />}<span><span className="block font-medium">{c.name}</span><span className="line-clamp-1 text-xs text-subtle">{c.description}</span></span></div></td>
                <td className={td}>{c.owner_name || '—'}</td><td className={td}>{c.item_count}</td><td className={td}>{timeAgo(c.updated_at)}</td>
                <td className={td}><Switch checked={c.is_featured} onChange={() => feature.mutate(c)} label="Featured" /></td>
                <td className={cn(td, 'text-right')}><Link to={`/collections/${c.id}`} target="_blank" className="rounded-lg p-2 hover:bg-elev"><ExternalLink className="inline h-4 w-4" /></Link></td>
              </tr>
            ))}</tbody>
          </table></div>
        )}
      </Panel>
    </>
  );
}
