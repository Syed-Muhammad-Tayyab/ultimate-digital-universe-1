import { Link } from 'react-router-dom';
import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { AlertTriangle, Boxes, FolderTree, Layers, MousePointerClick, Radar, Users, Eye, Inbox, Mail, ArrowRight } from 'lucide-react';
import { api } from '@/lib/api';
import { compact, number, timeAgo } from '@/lib/utils';
import { CategoryIcon } from '@/lib/icons';
import { useAuth } from '@/context/auth';
import { ResourceLogo } from '@/components/resource/bits';
import { PageHeader, Panel, StatCard, useChartColors } from '../components/kit';

interface Dash {
  totals: Record<string, number>;
  popular: { id: number; name: string; slug: string; website_url: string; logo_url: string | null; clicks: number; views: number; category_name: string; category_color: string }[];
  recent: { id: number; name: string; slug: string; website_url: string; logo_url: string | null; status: string; created_at: string; category_name: string }[];
  trendingCategories: { id: number; name: string; color: string; icon: string; clicks: number; views: number }[];
  activity: { id: number; action: string; entity: string; summary: string; user_name: string | null; created_at: string }[];
  daily: { day: string; views: number; clicks: number }[];
}

export default function Dashboard() {
  const { user, isAdmin } = useAuth();
  const qc = useQueryClient();
  const col = useChartColors();
  const { data, isLoading } = useQuery({ queryKey: ['admin', 'dashboard'], queryFn: () => api.get<Dash>('admin/dashboard') });
  // Link checking runs in short batches (works on serverless hosts like Vercel) until nothing is left.
  const [progress, setProgress] = useState<{ checked: number; broken: number; remaining: number } | null>(null);
  const verify = useMutation({
    mutationFn: async () => {
      type Batch = { startedAt: string; checked: number; broken: number; remaining: number };
      let startedAt: string | undefined; let checked = 0; let broken = 0;
      for (let i = 0; i < 100; i += 1) {
        const b: Batch = await api.post<Batch>('admin/verify-links', startedAt ? { startedAt } : {});
        startedAt = b.startedAt; checked += b.checked; broken += b.broken;
        setProgress({ checked, broken, remaining: b.remaining });
        if (!b.remaining || !b.checked) break;
      }
      return { checked, broken };
    },
    onSuccess: (j) => { toast.success(`Checked ${j.checked} resource(s) — ${j.broken} broken`); setProgress(null); qc.invalidateQueries({ queryKey: ['admin'] }); },
    onError: (e: Error) => { toast.error(e.message); setProgress(null); },
  });
  const t = data?.totals;
  const delta = t ? (t.clicks_prev_7d ? Math.round(((t.clicks_7d - t.clicks_prev_7d) / t.clicks_prev_7d) * 100) : t.clicks_7d ? 100 : null) : null;
  const maxCat = Math.max(1, ...(data?.trendingCategories.map((c) => c.clicks + c.views) || [1]));

  return (
    <>
      <PageHeader title={`Good ${new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 18 ? 'afternoon' : 'evening'}, ${user?.name.split(' ')[0]}`} text="Here’s what is happening across the universe today."
        actions={<><Link to="/admin/analytics" className="btn-ghost">Full analytics</Link><Link to="/admin/resources/new" className="btn-primary">Add resource</Link></>} />

      {isLoading || !t ? <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{Array.from({ length: 8 }).map((_, i) => <div key={i} className="skeleton h-32 rounded-2xl" />)}</div> : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard label="Total resources" value={number(t.resources)} icon={<Boxes className="h-4 w-4" />} hint={`${t.published} published · ${t.drafts} drafts`} />
          <StatCard label="Categories" value={t.categories} icon={<Layers className="h-4 w-4" />} tone="cyan" hint={`${t.subcategories} subcategories`} />
          <StatCard label="Subcategories" value={t.subcategories} icon={<FolderTree className="h-4 w-4" />} tone="cyan" />
          <StatCard label="Registered users" value={number(t.users)} icon={<Users className="h-4 w-4" />} tone="ok" hint={`+${t.new_users_7d} this week`} />
          <StatCard label="External link clicks" value={compact(t.clicks)} icon={<MousePointerClick className="h-4 w-4" />} delta={delta} hint={`${t.clicks_7d} in last 7 days`} />
          <StatCard label="Resource page views" value={compact(t.views)} icon={<Eye className="h-4 w-4" />} />
          <StatCard label="Inbox" value={t.open_reports + t.pending_submissions + t.new_messages} icon={<Inbox className="h-4 w-4" />} tone="warn" hint={`${t.open_reports} reports · ${t.pending_submissions} submissions`} />
          <StatCard label="Newsletter subscribers" value={number(t.subscribers)} icon={<Mail className="h-4 w-4" />} tone="ok" />
        </div>
      )}

      {t && (t.broken_links > 0 || t.unverified > 0) && (
        <div className="mt-4 flex flex-col gap-3 rounded-2xl border border-warn/30 bg-warn/10 p-4 sm:flex-row sm:items-center">
          <AlertTriangle className="h-5 w-5 shrink-0 text-warn" />
          <p className="flex-1 text-sm"><span className="font-semibold">{t.broken_links} broken</span> and <span className="font-semibold">{t.unverified} unverified</span> resource links. Run the link checker to refresh “last verified” dates.</p>
          {isAdmin && <button className="btn-ghost" onClick={() => verify.mutate()} disabled={verify.isPending}><Radar className={`h-4 w-4 ${verify.isPending ? 'animate-spin' : ''}`} />
            {progress ? `Checked ${progress.checked} · ${progress.remaining} left` : 'Verify links now'}</button>}
        </div>
      )}

      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        <Panel title="Traffic — last 14 days" className="xl:col-span-2" action={<span className="flex gap-3 text-xs text-muted"><span className="flex items-center gap-1"><i className="h-2 w-2 rounded-full bg-accent" />Views</span><span className="flex items-center gap-1"><i className="h-2 w-2 rounded-full bg-accent3" />Clicks</span></span>}>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data?.daily || []} margin={{ left: -20, right: 8, top: 8 }}>
                <defs>
                  <linearGradient id="gv" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={col.accent} stopOpacity={0.5} /><stop offset="100%" stopColor={col.accent} stopOpacity={0} /></linearGradient>
                  <linearGradient id="gc" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={col.accent3} stopOpacity={0.45} /><stop offset="100%" stopColor={col.accent3} stopOpacity={0} /></linearGradient>
                </defs>
                <CartesianGrid stroke={col.grid} vertical={false} />
                <XAxis dataKey="day" tickFormatter={(d: string) => d.slice(5)} tick={{ fontSize: 11, fill: col.tick }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: col.tick }} axisLine={false} tickLine={false} />
                <Tooltip {...col.tooltip} />
                <Area type="monotone" dataKey="views" stroke={col.accent} fill="url(#gv)" strokeWidth={2} />
                <Area type="monotone" dataKey="clicks" stroke={col.accent3} fill="url(#gc)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Panel>
        <Panel title="Trending categories (7 days)">
          <ul className="space-y-4">
            {data?.trendingCategories.map((c) => (
              <li key={c.id}>
                <div className="flex items-center gap-3 text-sm">
                  <span className="grid h-8 w-8 place-items-center rounded-lg" style={{ background: `${c.color}22` }}><CategoryIcon name={c.icon} className="h-4 w-4" style={{ color: c.color }} /></span>
                  <span className="flex-1 truncate">{c.name}</span>
                  <span className="text-xs text-subtle">{c.clicks} clicks · {c.views} views</span>
                </div>
                <div className="ml-11 mt-2 h-1.5 overflow-hidden rounded-full bg-elev"><div className="h-full rounded-full" style={{ width: `${Math.max(4, ((c.clicks + c.views) / maxCat) * 100)}%`, background: c.color }} /></div>
              </li>
            ))}
          </ul>
        </Panel>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        <Panel title="Most popular resources" pad={false} action={<Link to="/admin/resources?sort=clicks" className="text-xs font-semibold text-accent">All</Link>}>
          <ul className="divide-y">
            {data?.popular.map((r, i) => (
              <li key={r.id} className="flex items-center gap-3 px-5 py-3">
                <span className="w-5 font-mono text-xs text-subtle">{i + 1}</span>
                <ResourceLogo r={r} size={34} />
                <div className="min-w-0 flex-1"><Link to={`/admin/resources/${r.id}`} className="block truncate text-sm font-medium hover:text-accent">{r.name}</Link><span className="text-xs text-subtle">{r.category_name}</span></div>
                <span className="text-right text-xs"><span className="block font-semibold">{number(r.clicks)}</span><span className="text-subtle">clicks</span></span>
              </li>
            ))}
          </ul>
        </Panel>
        <Panel title="Recently added" pad={false} action={<Link to="/admin/resources?sort=recent" className="text-xs font-semibold text-accent">All</Link>}>
          <ul className="divide-y">
            {data?.recent.map((r) => (
              <li key={r.id} className="flex items-center gap-3 px-5 py-3">
                <ResourceLogo r={r} size={34} />
                <div className="min-w-0 flex-1"><Link to={`/admin/resources/${r.id}`} className="block truncate text-sm font-medium hover:text-accent">{r.name}</Link><span className="text-xs text-subtle">{r.category_name} · {timeAgo(r.created_at)}</span></div>
                <span className={r.status === 'published' ? 'rounded-full bg-ok/10 px-2 py-0.5 text-[10px] font-semibold text-ok' : 'rounded-full bg-warn/10 px-2 py-0.5 text-[10px] font-semibold text-warn'}>{r.status}</span>
              </li>
            ))}
          </ul>
        </Panel>
        <Panel title="Recent admin activity" pad={false} action={<Link to="/admin/activity" className="text-xs font-semibold text-accent">Logs</Link>}>
          <ul className="divide-y">
            {data?.activity.length ? data.activity.map((a) => (
              <li key={a.id} className="px-5 py-3 text-sm">
                <div className="line-clamp-1">{a.summary}</div>
                <div className="mt-0.5 text-xs text-subtle">{a.user_name || 'System'} · {timeAgo(a.created_at)}</div>
              </li>
            )) : <li className="px-5 py-6 text-sm text-muted">No activity yet.</li>}
          </ul>
          <div className="border-t p-3"><Link to="/admin/inbox" className="flex items-center justify-center gap-1 text-xs font-semibold text-accent">Review inbox <ArrowRight className="h-3 w-3" /></Link></div>
        </Panel>
      </div>
    </>
  );
}
