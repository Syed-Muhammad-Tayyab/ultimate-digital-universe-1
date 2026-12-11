import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { api } from '@/lib/api';
import { number, PLATFORM_META, PRICING_META } from '@/lib/utils';
import type { Platform, Pricing } from '@/lib/types';
import { ResourceLogo } from '@/components/resource/bits';
import { Select } from '@/components/ui/primitives';
import { PageHeader, Panel, StatCard, useChartColors } from '../components/kit';
import { Eye, MousePointerClick, Percent, UserPlus } from 'lucide-react';

interface A {
  days: number; daily: { day: string; views: number; clicks: number }[];
  topResources: { id: number; name: string; slug: string; website_url: string; logo_url: string | null; category_name: string; views: number; clicks: number }[];
  byCategory: { name: string; color: string; views: number; clicks: number; resources: number }[];
  pricing: { name: Pricing; value: number }[]; platforms: { name: Platform; value: number }[];
  signups: { day: string; signups: number }[]; topSearches: { query: string; searches: number; avg_results: number }[];
  zeroSearches: { query: string; searches: number }[]; linkTypes: { name: string; value: number }[];
}

export default function Analytics() {
  const [days, setDays] = useState(30);
  const col = useChartColors();
  const { data } = useQuery({ queryKey: ['admin', 'analytics', days], queryFn: () => api.get<A>(`admin/analytics?days=${days}`) });
  const sum = (k: 'views' | 'clicks') => data?.daily.reduce((n, d) => n + Number(d[k]), 0) || 0;
  const signups = data?.signups.reduce((n, d) => n + Number(d.signups), 0) || 0;
  const ctr = sum('views') ? Math.round((sum('clicks') / sum('views')) * 1000) / 10 : 0;
  const PIE = [col.accent, col.accent3, col.accent2, col.warn, col.ok, col.danger];
  const axis = { tick: { fontSize: 11, fill: col.tick }, axisLine: false, tickLine: false } as const;

  return (
    <>
      <PageHeader title="Analytics & reports" text="All numbers come from real page views, outbound clicks, searches and sign-ups."
        actions={<Select className="h-10 w-40" value={days} onChange={(e) => setDays(Number(e.target.value))}>{[7, 30, 90, 365].map((d) => <option key={d} value={d}>Last {d} days</option>)}</Select>} />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Resource views" value={number(sum('views'))} icon={<Eye className="h-4 w-4" />} />
        <StatCard label="Outbound clicks" value={number(sum('clicks'))} icon={<MousePointerClick className="h-4 w-4" />} tone="cyan" />
        <StatCard label="Click-through rate" value={`${ctr}%`} icon={<Percent className="h-4 w-4" />} tone="ok" hint="clicks ÷ views" />
        <StatCard label="New users" value={signups} icon={<UserPlus className="h-4 w-4" />} tone="warn" />
      </div>
      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        <Panel title="Views & clicks" className="xl:col-span-2">
          <div className="h-72"><ResponsiveContainer><AreaChart data={data?.daily || []} margin={{ left: -20, right: 8 }}>
            <defs><linearGradient id="a1" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={col.accent} stopOpacity={0.5} /><stop offset="100%" stopColor={col.accent} stopOpacity={0} /></linearGradient>
              <linearGradient id="a2" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={col.accent3} stopOpacity={0.45} /><stop offset="100%" stopColor={col.accent3} stopOpacity={0} /></linearGradient></defs>
            <CartesianGrid stroke={col.grid} vertical={false} /><XAxis dataKey="day" tickFormatter={(d: string) => d.slice(5)} {...axis} /><YAxis allowDecimals={false} {...axis} /><Tooltip {...col.tooltip} />
            <Area type="monotone" dataKey="views" stroke={col.accent} fill="url(#a1)" strokeWidth={2} /><Area type="monotone" dataKey="clicks" stroke={col.accent3} fill="url(#a2)" strokeWidth={2} />
          </AreaChart></ResponsiveContainer></div>
        </Panel>
        <Panel title="Resources by pricing">
          <div className="h-56"><ResponsiveContainer><PieChart><Pie data={data?.pricing.map((p) => ({ ...p, label: PRICING_META[p.name]?.label, value: Number(p.value) })) || []} dataKey="value" nameKey="label" innerRadius={55} outerRadius={85} paddingAngle={3} stroke="none">
            {data?.pricing.map((_, i) => <Cell key={i} fill={PIE[i % PIE.length]} />)}</Pie><Tooltip {...col.tooltip} /></PieChart></ResponsiveContainer></div>
          <ul className="mt-2 grid grid-cols-2 gap-2 text-xs">{data?.pricing.map((p, i) => <li key={p.name} className="flex items-center gap-2"><i className="h-2.5 w-2.5 rounded-full" style={{ background: PIE[i % PIE.length] }} />{PRICING_META[p.name]?.label} <span className="ml-auto text-subtle">{p.value}</span></li>)}</ul>
        </Panel>
      </div>
      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <Panel title="Engagement by category">
          <div className="h-96"><ResponsiveContainer><BarChart data={data?.byCategory.map((c) => ({ ...c, short: c.name.split(' & ')[0].split(' ').slice(0, 2).join(' '), views: Number(c.views), clicks: Number(c.clicks) })) || []} layout="vertical" margin={{ left: 30 }}>
            <CartesianGrid stroke={col.grid} horizontal={false} /><XAxis type="number" allowDecimals={false} {...axis} /><YAxis type="category" dataKey="short" width={110} {...axis} /><Tooltip {...col.tooltip} />
            <Bar dataKey="views" stackId="a" fill={col.accent} radius={[0, 0, 0, 0]} /><Bar dataKey="clicks" stackId="a" fill={col.accent3} radius={[0, 6, 6, 0]} />
          </BarChart></ResponsiveContainer></div>
        </Panel>
        <Panel title="Top resources (by clicks)" pad={false}>
          <ul className="divide-y">{data?.topResources.length ? data.topResources.map((r, i) => (
            <li key={r.id} className="flex items-center gap-3 px-5 py-3 text-sm"><span className="w-5 font-mono text-xs text-subtle">{i + 1}</span><ResourceLogo r={r} size={32} /><span className="min-w-0 flex-1"><span className="block truncate font-medium">{r.name}</span><span className="text-xs text-subtle">{r.category_name}</span></span><span className="text-xs text-muted">{number(r.views)} views · <b className="text-fg">{number(r.clicks)}</b> clicks</span></li>
          )) : <li className="px-5 py-8 text-sm text-muted">No traffic recorded in this period yet.</li>}</ul>
        </Panel>
      </div>
      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        <Panel title="Platforms covered">
          <div className="h-64"><ResponsiveContainer><BarChart data={data?.platforms.map((p) => ({ name: PLATFORM_META[p.name]?.label || p.name, value: Number(p.value) })) || []} margin={{ left: -20 }}>
            <CartesianGrid stroke={col.grid} vertical={false} /><XAxis dataKey="name" {...axis} /><YAxis allowDecimals={false} {...axis} /><Tooltip {...col.tooltip} /><Bar dataKey="value" fill={col.accent2} radius={[6, 6, 0, 0]} />
          </BarChart></ResponsiveContainer></div>
        </Panel>
        <Panel title="Top searches" pad={false}>
          <ul className="divide-y text-sm">{data?.topSearches.length ? data.topSearches.map((s) => <li key={s.query} className="flex justify-between px-5 py-2.5"><span className="truncate">{s.query}</span><span className="text-xs text-subtle">{s.searches}× · ~{s.avg_results} results</span></li>) : <li className="px-5 py-8 text-muted">No searches yet.</li>}</ul>
        </Panel>
        <Panel title="Searches with no results" pad={false}>
          <ul className="divide-y text-sm">{data?.zeroSearches.length ? data.zeroSearches.map((s) => <li key={s.query} className="flex justify-between px-5 py-2.5"><span className="truncate">{s.query}</span><span className="text-xs text-warn">{s.searches}×</span></li>) : <li className="px-5 py-8 text-muted">Great — every search found something.</li>}</ul>
          <p className="border-t px-5 py-3 text-xs text-subtle">These are content gaps worth filling.</p>
        </Panel>
      </div>
    </>
  );
}
