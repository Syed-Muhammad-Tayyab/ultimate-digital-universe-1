import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Search, Trash2 } from 'lucide-react';
import { api, qs } from '@/lib/api';
import type { Role } from '@/lib/types';
import { cn, formatDate, timeAgo } from '@/lib/utils';
import { useAuth } from '@/context/auth';
import { useDebounce } from '@/hooks/useDebounce';
import { Pagination, Select, Spinner, Switch } from '@/components/ui/primitives';
import { PageHeader, Panel, td, th } from '../components/kit';

interface AdminUser { id: number; name: string; email: string; role: Role; is_active: boolean; created_at: string; last_login_at: string | null; favorites: number }

export default function AdminUsers() {
  const { user: me, isAdmin } = useAuth();
  const qc = useQueryClient();
  const [q, setQ] = useState('');
  const [role, setRole] = useState('');
  const [page, setPage] = useState(1);
  const dq = useDebounce(q, 300);
  const { data, isLoading } = useQuery({
    queryKey: ['admin', 'users', dq, role, page],
    queryFn: () => api.get<{ items: AdminUser[]; total: number; page: number; pages: number }>(`admin/users${qs({ q: dq, role, page })}`),
    placeholderData: keepPreviousData, enabled: isAdmin,
  });
  const update = useMutation({
    mutationFn: ({ id, patch }: { id: number; patch: Partial<AdminUser> }) => api.patch(`admin/users/${id}`, patch),
    onSuccess: () => { toast.success('User updated'); qc.invalidateQueries({ queryKey: ['admin', 'users'] }); },
    onError: (e: Error) => toast.error(e.message),
  });
  const del = useMutation({
    mutationFn: (id: number) => api.del(`admin/users/${id}`),
    onSuccess: () => { toast.success('User deleted'); qc.invalidateQueries({ queryKey: ['admin', 'users'] }); },
    onError: (e: Error) => toast.error(e.message),
  });
  if (!isAdmin) return <Navigate to="/admin" replace />;
  const roles: Role[] = me?.role === 'superadmin' ? ['user', 'editor', 'admin', 'superadmin'] : ['user', 'editor'];

  return (
    <>
      <PageHeader title="Users" text={`${data?.total ?? 0} registered accounts. Editors manage content; admins also manage users and settings.`} />
      <Panel pad={false}>
        <div className="flex flex-wrap gap-3 border-b p-4">
          <label className="flex h-10 min-w-56 flex-1 items-center gap-2 rounded-xl border bg-bg/60 px-3"><Search className="h-4 w-4 text-subtle" /><input value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} placeholder="Search name or email…" className="flex-1 bg-transparent text-sm outline-none" /></label>
          <Select className="h-10 w-40" value={role} onChange={(e) => { setRole(e.target.value); setPage(1); }}><option value="">All roles</option>{['user', 'editor', 'admin', 'superadmin'].map((r) => <option key={r} value={r} className="capitalize">{r}</option>)}</Select>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[860px] text-sm">
            <thead className="border-b"><tr><th className={th}>User</th><th className={th}>Role</th><th className={th}>Active</th><th className={th}>Favourites</th><th className={th}>Joined</th><th className={th}>Last login</th><th className={cn(th, 'text-right')}>Actions</th></tr></thead>
            <tbody className="divide-y">
              {isLoading ? <tr><td className={td} colSpan={7}><Spinner /></td></tr> : data?.items.map((u) => {
                const self = u.id === me?.id;
                return (
                  <tr key={u.id} className="hover:bg-elev/40">
                    <td className={td}><div className="flex items-center gap-3"><span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-accent to-accent2 font-bold text-white">{u.name[0]}</span><span><span className="block font-medium">{u.name}{self && <span className="ml-2 text-xs text-accent">(you)</span>}</span><span className="text-xs text-subtle">{u.email}</span></span></div></td>
                    <td className={td}>
                      <Select className="h-9 w-36 capitalize" value={u.role} disabled={self} onChange={(e) => update.mutate({ id: u.id, patch: { role: e.target.value as Role } })}>
                        {[...new Set([...roles, u.role])].map((r) => <option key={r} value={r} disabled={!roles.includes(r)}>{r}</option>)}
                      </Select>
                    </td>
                    <td className={td}><Switch checked={u.is_active} disabled={self} onChange={(v) => update.mutate({ id: u.id, patch: { is_active: v } })} label="Active" /></td>
                    <td className={td}>{u.favorites}</td>
                    <td className={td}>{formatDate(u.created_at)}</td>
                    <td className={cn(td, 'text-muted')}>{u.last_login_at ? timeAgo(u.last_login_at) : 'Never'}</td>
                    <td className={cn(td, 'text-right')}>{!self && <button onClick={() => confirm(`Delete ${u.email}? Their favourites and collections are removed too.`) && del.mutate(u.id)} className="rounded-lg p-2 text-danger hover:bg-danger/10" aria-label="Delete user"><Trash2 className="h-4 w-4" /></button>}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div className="p-4"><Pagination page={page} pages={data?.pages || 1} onChange={setPage} /></div>
      </Panel>
    </>
  );
}
