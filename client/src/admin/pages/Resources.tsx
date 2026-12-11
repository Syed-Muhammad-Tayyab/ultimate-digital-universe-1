import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { CheckCircle2, CircleAlert, CircleHelp, ExternalLink, Pencil, Plus, Radar, Search, Trash2 } from 'lucide-react';
import { api, qs } from '@/lib/api';
import type { Paged, Resource } from '@/lib/types';
import { cn, number, timeAgo } from '@/lib/utils';
import { useAuth } from '@/context/auth';
import { useCategories } from '@/hooks/useCategories';
import { useDebounce } from '@/hooks/useDebounce';
import { Pagination, Select, Spinner, Switch } from '@/components/ui/primitives';
import { PricingBadge, ResourceLogo } from '@/components/resource/bits';
import { PageHeader, Panel, td, th } from '../components/kit';

export default function AdminResources() {
  const { isAdmin } = useAuth();
  const qc = useQueryClient();
  const [sp, setSp] = useSearchParams();
  const { data: cats } = useCategories(true);
  const [q, setQ] = useState(sp.get('q') || '');
  const dq = useDebounce(q, 300);
  const [sel, setSel] = useState<number[]>([]);
  const f = {
    q: dq, status: sp.get('status') || '', category_id: sp.get('category_id') || '', subcategory_id: sp.get('subcategory_id') || '',
    link_status: sp.get('link_status') || '', featured: sp.get('featured') || '', sort: sp.get('sort') || 'updated', page: Number(sp.get('page') || 1),
  };
  const setF = (k: string, v: string) => { const n = new URLSearchParams(sp); if (v) n.set(k, v); else n.delete(k); if (k !== 'page') n.delete('page'); setSp(n, { replace: true }); };
  useEffect(() => { if (dq !== (sp.get('q') || '')) setF('q', dq); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [dq]);

  const { data, isLoading, isFetching } = useQuery({
    queryKey: ['admin', 'resources', f],
    queryFn: () => api.get<Paged<Resource>>(`resources/admin/list${qs({ ...f, limit: 20 })}`),
    placeholderData: keepPreviousData,
  });
  const refresh = () => { qc.invalidateQueries({ queryKey: ['admin'] }); qc.invalidateQueries({ queryKey: ['home'] }); qc.invalidateQueries({ queryKey: ['resources'] }); };

  const flag = useMutation({
    mutationFn: ({ id, patch }: { id: number; patch: Record<string, unknown> }) => api.patch(`resources/${id}/flags`, patch),
    onSuccess: refresh, onError: (e: Error) => toast.error(e.message),
  });
  const verify = useMutation({
    mutationFn: (id: number) => api.post<{ link_status: string; link_status_detail: string }>(`resources/${id}/verify`),
    onSuccess: (r) => { toast[r.link_status === 'ok' ? 'success' : 'error'](`Link check: ${r.link_status} (${r.link_status_detail})`); refresh(); },
    onError: (e: Error) => toast.error(e.message),
  });
  const del = useMutation({
    mutationFn: (id: number) => api.del(`resources/${id}`),
    onSuccess: () => { toast.success('Resource deleted'); refresh(); },
    onError: (e: Error) => toast.error(e.message),
  });
  const bulk = useMutation({
    mutationFn: (action: string) => api.post<{ count: number }>('resources/bulk', { ids: sel, action }),
    onSuccess: (r, action) => { toast.success(`${action} applied to ${r.count} resource(s)`); setSel([]); refresh(); },
    onError: (e: Error) => toast.error(e.message),
  });
  const items = data?.items || [];
  const allSel = items.length > 0 && items.every((r) => sel.includes(r.id));

  return (
    <>
      <PageHeader title="Resources" text={`${number(data?.total || 0)} resources match your filters.`} actions={<Link to="/admin/resources/new" className="btn-primary"><Plus className="h-4 w-4" /> Add resource</Link>} />
      <Panel pad={false}>
        <div className="flex flex-wrap gap-3 border-b p-4">
          <label className="flex h-10 min-w-56 flex-1 items-center gap-2 rounded-xl border bg-bg/60 px-3"><Search className="h-4 w-4 text-subtle" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search resources…" className="flex-1 bg-transparent text-sm outline-none" /></label>
          <Select className="h-10 w-48" value={f.category_id} onChange={(e) => setF('category_id', e.target.value)}><option value="">All categories</option>{cats?.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</Select>
          <Select className="h-10 w-36" value={f.status} onChange={(e) => setF('status', e.target.value)}><option value="">Any status</option><option value="published">Published</option><option value="draft">Draft</option></Select>
          <Select className="h-10 w-36" value={f.link_status} onChange={(e) => setF('link_status', e.target.value)}><option value="">Any link state</option><option value="ok">Verified</option><option value="broken">Broken</option><option value="unknown">Unverified</option></Select>
          <Select className="h-10 w-40" value={f.sort} onChange={(e) => setF('sort', e.target.value)}><option value="updated">Recently updated</option><option value="recent">Recently added</option><option value="clicks">Most clicks</option><option value="popular">Popularity</option><option value="az">A–Z</option></Select>
        </div>
        {sel.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 border-b bg-accent/10 px-4 py-2.5 text-sm">
            <span className="font-semibold">{sel.length} selected</span>
            {['publish', 'unpublish', 'feature', 'unfeature', 'trend', 'untrend'].map((a) => <button key={a} onClick={() => bulk.mutate(a)} className="chip h-7 capitalize">{a}</button>)}
            {isAdmin && <button onClick={() => confirm(`Delete ${sel.length} resources permanently?`) && bulk.mutate('delete')} className="chip h-7 border-danger/40 text-danger">Delete</button>}
            <button onClick={() => setSel([])} className="ml-auto text-xs text-muted">Clear</button>
          </div>
        )}
        <div className={cn('overflow-x-auto transition-opacity', isFetching && 'opacity-60')}>
          <table className="w-full min-w-[1060px] text-sm">
            <thead className="border-b"><tr>
              <th className={cn(th, 'w-10')}><input type="checkbox" checked={allSel} onChange={() => setSel(allSel ? [] : items.map((r) => r.id))} aria-label="Select all" className="accent-[rgb(var(--c-accent))]" /></th>
              <th className={th}>Resource</th><th className={th}>Category</th><th className={th}>Pricing</th><th className={th}>Published</th><th className={th}>Featured</th><th className={th}>Trending</th><th className={th}>Links</th><th className={th}>Clicks</th><th className={cn(th, 'text-right')}>Actions</th>
            </tr></thead>
            <tbody className="divide-y">
              {isLoading ? <tr><td className={td} colSpan={10}><Spinner /></td></tr> : !items.length ? <tr><td className={cn(td, 'py-10 text-center text-muted')} colSpan={10}>No resources found.</td></tr> : items.map((r) => (
                <tr key={r.id} className="hover:bg-elev/40">
                  <td className={td}><input type="checkbox" checked={sel.includes(r.id)} onChange={() => setSel((s) => (s.includes(r.id) ? s.filter((x) => x !== r.id) : [...s, r.id]))} aria-label={`Select ${r.name}`} className="accent-[rgb(var(--c-accent))]" /></td>
                  <td className={td}><div className="flex items-center gap-3"><ResourceLogo r={r} size={36} /><div className="min-w-0"><Link to={`/admin/resources/${r.id}`} className="block max-w-[220px] truncate font-medium hover:text-accent">{r.name}</Link><span className="text-xs text-subtle">updated {timeAgo(r.updated_at)}</span></div></div></td>
                  <td className={td}><div className="max-w-[180px] truncate">{r.category_name}</div><div className="max-w-[180px] truncate text-xs text-subtle">{r.subcategory_name}</div></td>
                  <td className={td}><PricingBadge pricing={r.pricing} /></td>
                  <td className={td}><Switch checked={r.status === 'published'} onChange={(v) => flag.mutate({ id: r.id, patch: { status: v ? 'published' : 'draft' } })} label="Published" /></td>
                  <td className={td}><Switch checked={r.is_featured} onChange={(v) => flag.mutate({ id: r.id, patch: { is_featured: v } })} label="Featured" /></td>
                  <td className={td}><Switch checked={r.is_trending} onChange={(v) => flag.mutate({ id: r.id, patch: { is_trending: v } })} label="Trending" /></td>
                  <td className={td}>
                    <button onClick={() => verify.mutate(r.id)} disabled={verify.isPending && verify.variables === r.id} className="flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs hover:bg-elev" title={r.link_status_detail || 'Verify links now'}>
                      {verify.isPending && verify.variables === r.id ? <Spinner className="h-3.5 w-3.5" /> : r.link_status === 'ok' ? <CheckCircle2 className="h-3.5 w-3.5 text-ok" /> : r.link_status === 'broken' ? <CircleAlert className="h-3.5 w-3.5 text-danger" /> : <CircleHelp className="h-3.5 w-3.5 text-subtle" />}
                      {r.last_verified_at ? timeAgo(r.last_verified_at) : 'Verify'}
                    </button>
                  </td>
                  <td className={td}>{number(r.clicks)}</td>
                  <td className={cn(td, 'text-right')}>
                    <div className="inline-flex gap-1">
                      <a href={`/resource/${r.slug}${r.status === 'draft' ? '?preview=1' : ''}`} target="_blank" rel="noopener" className="rounded-lg p-2 hover:bg-elev" title="View"><ExternalLink className="h-4 w-4" /></a>
                      <Link to={`/admin/resources/${r.id}`} className="rounded-lg p-2 hover:bg-elev" title="Edit"><Pencil className="h-4 w-4" /></Link>
                      {isAdmin && <button onClick={() => confirm(`Delete “${r.name}” permanently?`) && del.mutate(r.id)} className="rounded-lg p-2 text-danger hover:bg-danger/10" title="Delete"><Trash2 className="h-4 w-4" /></button>}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="p-4"><Pagination page={data?.page || 1} pages={data?.pages || 1} onChange={(p) => setF('page', String(p))} /></div>
      </Panel>
      <p className="mt-4 flex items-center gap-2 text-xs text-subtle"><Radar className="h-3.5 w-3.5" /> Click a link state to re-verify that resource’s official links instantly.</p>
    </>
  );
}
