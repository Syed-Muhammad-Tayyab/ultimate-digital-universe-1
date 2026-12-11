import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Download, Search, Trash2 } from 'lucide-react';
import { api } from '@/lib/api';
import { cn, formatDate } from '@/lib/utils';
import { useAuth } from '@/context/auth';
import { EmptyState, Spinner } from '@/components/ui/primitives';
import { PageHeader, Panel, StatCard, td, th } from '../components/kit';
import { Mail, UserMinus } from 'lucide-react';

interface Sub { id: number; email: string; status: string; created_at: string }

export default function Newsletter() {
  const { isAdmin } = useAuth();
  const qc = useQueryClient();
  const [q, setQ] = useState('');
  const { data, isLoading } = useQuery({ queryKey: ['admin', 'newsletter'], queryFn: () => api.get<Sub[]>('admin/newsletter') });
  const del = useMutation({ mutationFn: (id: number) => api.del(`admin/newsletter/${id}`), onSuccess: () => { toast.success('Subscriber removed'); qc.invalidateQueries({ queryKey: ['admin', 'newsletter'] }); } });
  const rows = (data || []).filter((s) => s.email.includes(q.toLowerCase()));
  const active = data?.filter((s) => s.status === 'subscribed').length || 0;
  return (
    <>
      <PageHeader title="Newsletter" text="People who subscribed to the weekly digest." actions={<a href="/api/admin/newsletter?format=csv" className="btn-ghost"><Download className="h-4 w-4" /> Export CSV</a>} />
      <div className="mb-6 grid gap-4 sm:grid-cols-2">
        <StatCard label="Active subscribers" value={active} icon={<Mail className="h-4 w-4" />} tone="ok" />
        <StatCard label="Unsubscribed" value={(data?.length || 0) - active} icon={<UserMinus className="h-4 w-4" />} tone="warn" />
      </div>
      <Panel pad={false}>
        <div className="border-b p-4"><label className="flex h-10 max-w-sm items-center gap-2 rounded-xl border bg-bg/60 px-3"><Search className="h-4 w-4 text-subtle" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search email…" className="flex-1 bg-transparent text-sm outline-none" /></label></div>
        {isLoading ? <div className="p-5"><Spinner /></div> : !rows.length ? <div className="p-5"><EmptyState title="No subscribers yet" text="The homepage and footer forms add people here." /></div> : (
          <div className="overflow-x-auto"><table className="w-full min-w-[560px] text-sm">
            <thead className="border-b"><tr><th className={th}>Email</th><th className={th}>Status</th><th className={th}>Subscribed</th><th className={cn(th, 'text-right')}></th></tr></thead>
            <tbody className="divide-y">{rows.map((s) => (
              <tr key={s.id} className="hover:bg-elev/40"><td className={td}>{s.email}</td>
                <td className={td}><span className={cn('rounded-full px-2 py-0.5 text-[11px] font-semibold', s.status === 'subscribed' ? 'bg-ok/10 text-ok' : 'bg-warn/10 text-warn')}>{s.status}</span></td>
                <td className={td}>{formatDate(s.created_at)}</td>
                <td className={cn(td, 'text-right')}>{isAdmin && <button onClick={() => confirm(`Remove ${s.email}?`) && del.mutate(s.id)} className="rounded-lg p-2 text-danger hover:bg-danger/10" aria-label="Remove"><Trash2 className="h-4 w-4" /></button>}</td></tr>
            ))}</tbody>
          </table></div>
        )}
      </Panel>
    </>
  );
}
