import { useState } from 'react';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { api, qs } from '@/lib/api';
import { cn, formatDate } from '@/lib/utils';
import { Pagination, Select, Spinner } from '@/components/ui/primitives';
import { PageHeader, Panel, td, th } from '../components/kit';

interface Log { id: number; action: string; entity: string; entity_id: number | null; summary: string; ip: string | null; user_name: string | null; user_email: string | null; created_at: string }
const TONE: Record<string, string> = { create: 'bg-ok/10 text-ok', delete: 'bg-danger/10 text-danger', update: 'bg-accent/10 text-accent', login: 'bg-accent3/10 text-accent3', verify: 'bg-warn/10 text-warn', approve: 'bg-ok/10 text-ok', reject: 'bg-danger/10 text-danger' };

export default function Activity() {
  const [page, setPage] = useState(1);
  const [entity, setEntity] = useState('');
  const { data, isLoading } = useQuery({
    queryKey: ['admin', 'activity', page, entity],
    queryFn: () => api.get<{ items: Log[]; pages: number; total: number }>(`admin/activity${qs({ page, entity })}`),
    placeholderData: keepPreviousData,
  });
  return (
    <>
      <PageHeader title="Activity logs" text={`${data?.total ?? 0} recorded admin actions — every create, update, delete, sign-in and verification.`}
        actions={<Select className="h-10 w-44 capitalize" value={entity} onChange={(e) => { setEntity(e.target.value); setPage(1); }}>{['', 'resource', 'category', 'subcategory', 'user', 'settings', 'submission', 'report', 'admin', 'media', 'collection', 'newsletter'].map((x) => <option key={x} value={x}>{x || 'All entities'}</option>)}</Select>} />
      <Panel pad={false}>
        <div className="overflow-x-auto"><table className="w-full min-w-[760px] text-sm">
          <thead className="border-b"><tr><th className={th}>When</th><th className={th}>Who</th><th className={th}>Action</th><th className={th}>Summary</th><th className={th}>IP</th></tr></thead>
          <tbody className="divide-y">{isLoading ? <tr><td className={td} colSpan={5}><Spinner /></td></tr> : data?.items.map((l) => (
            <tr key={l.id} className="hover:bg-elev/40">
              <td className={cn(td, 'whitespace-nowrap text-muted')}>{formatDate(l.created_at)} <span className="text-subtle">{new Date(l.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span></td>
              <td className={td}>{l.user_name || 'System'}<div className="text-xs text-subtle">{l.user_email}</div></td>
              <td className={td}><span className={cn('rounded-full px-2 py-0.5 text-[11px] font-semibold capitalize', TONE[l.action] || 'bg-elev text-muted')}>{l.action}</span> <span className="text-xs text-subtle">{l.entity}</span></td>
              <td className={td}>{l.summary}</td>
              <td className={cn(td, 'font-mono text-xs text-subtle')}>{l.ip}</td>
            </tr>
          ))}</tbody>
        </table></div>
        <div className="p-4"><Pagination page={page} pages={data?.pages || 1} onChange={setPage} /></div>
      </Panel>
    </>
  );
}
