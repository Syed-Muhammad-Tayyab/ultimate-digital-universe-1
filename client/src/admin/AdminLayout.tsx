import { Suspense, useEffect, useState } from 'react';
import { Link, Navigate, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  Activity as ActivityIcon, BarChart3, Bell, Boxes, ExternalLink, FolderTree, Inbox as InboxIcon, Layers, LayoutDashboard,
  LogOut, Mail, Menu, Settings, Users, X, FolderHeart, Plus,
} from 'lucide-react';
import { api } from '@/lib/api';
import { cn } from '@/lib/utils';
import { useAuth } from '@/context/auth';
import { LogoMark } from '@/components/layout/Logo';
import { ThemeToggle } from '@/components/layout/ThemeToggle';
import { PageLoader } from '@/components/layout/PublicLayout';
import { Seo } from '@/components/ui/Seo';

interface Totals { open_reports: number; pending_submissions: number; new_messages: number; broken_links: number }

const NAV = [
  { group: 'General', items: [
    { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
    { to: '/admin/analytics', label: 'Analytics', icon: BarChart3 },
  ] },
  { group: 'Content', items: [
    { to: '/admin/resources', label: 'Resources', icon: Boxes },
    { to: '/admin/categories', label: 'Categories', icon: Layers },
    { to: '/admin/subcategories', label: 'Subcategories', icon: FolderTree },
    { to: '/admin/collections', label: 'Collections', icon: FolderHeart },
  ] },
  { group: 'Community', items: [
    { to: '/admin/inbox', label: 'Inbox', icon: InboxIcon, badge: true },
    { to: '/admin/newsletter', label: 'Newsletter', icon: Mail },
    { to: '/admin/users', label: 'Users', icon: Users, admin: true },
  ] },
  { group: 'System', items: [
    { to: '/admin/settings', label: 'Settings', icon: Settings },
    { to: '/admin/activity', label: 'Activity logs', icon: ActivityIcon },
  ] },
];

export default function AdminLayout() {
  const { user, loading, isStaff, isAdmin, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const nav = useNavigate();
  useEffect(() => setOpen(false), [pathname]);

  const { data: health } = useQuery({
    queryKey: ['admin', 'health'],
    queryFn: () => fetch('/api/health').then((r) => r.json() as Promise<{ status: string; db: string }>),
    refetchInterval: 60_000, enabled: isStaff,
  });
  const { data: totals } = useQuery({
    queryKey: ['admin', 'dashboard'],
    queryFn: () => api.get<{ totals: Totals }>('admin/dashboard'),
    select: (d) => d.totals, enabled: isStaff, refetchInterval: 120_000,
  });
  const inboxCount = (totals?.open_reports || 0) + (totals?.pending_submissions || 0) + (totals?.new_messages || 0);

  if (loading) return <PageLoader />;
  if (!user) return <Navigate to="/admin/login" state={{ from: pathname }} replace />;
  if (!isStaff) return <Navigate to="/" replace />;

  const Sidebar = (
    <div className="flex h-full flex-col">
      <Link to="/admin" className="flex items-center gap-3 px-2 py-1">
        <LogoMark className="h-10 w-10" />
        <span className="leading-tight"><span className="block font-display font-semibold">UDU Admin</span><span className="text-[11px] text-subtle">Control center</span></span>
      </Link>
      <Link to="/admin/resources/new" className="btn-primary mt-6"><Plus className="h-4 w-4" /> New resource</Link>
      <nav className="mt-6 flex-1 space-y-6 overflow-y-auto" aria-label="Admin">
        {NAV.map((g) => (
          <div key={g.group}>
            <div className="px-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-subtle">{g.group}</div>
            <div className="mt-2 space-y-0.5">
              {g.items.filter((i) => !('admin' in i) || isAdmin).map((i) => (
                <NavLink key={i.to} to={i.to} end={'end' in i} className={({ isActive }) => cn('flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition', isActive ? 'bg-accent/15 text-fg shadow-[inset_2px_0_0_rgb(var(--c-accent))]' : 'text-muted hover:bg-elev hover:text-fg')}>
                  <i.icon className="h-4 w-4" />{i.label}
                  {'badge' in i && inboxCount > 0 && <span className="ml-auto rounded-full bg-accent px-2 text-[10px] font-bold text-white">{inboxCount}</span>}
                </NavLink>
              ))}
            </div>
          </div>
        ))}
      </nav>
      <div className="mt-4 hidden rounded-2xl border bg-gradient-to-br from-accent/20 to-accent2/10 p-4 [@media(min-height:1000px)]:block">
        <div className="text-sm font-semibold">Need a fresh look?</div>
        <p className="mt-1 text-xs text-muted">Homepage text, sections and theme live in Settings.</p>
        <Link to="/admin/settings" className="mt-3 inline-block text-xs font-semibold text-accent">Open settings →</Link>
      </div>
      <p className="mt-4 px-2 text-[10px] text-subtle">Developed by Syed Muhammad Tayyab</p>
    </div>
  );

  return (
    <div className="min-h-screen bg-bg">
      <Seo title="Admin" noindex />
      <aside className="glass fixed inset-y-3 left-3 z-40 hidden w-64 rounded-3xl p-4 lg:block">{Sidebar}</aside>
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/60" onClick={() => setOpen(false)} />
          <aside className="glass-strong absolute inset-y-0 left-0 w-72 p-4">
            <button className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-xl hover:bg-elev" onClick={() => setOpen(false)} aria-label="Close menu"><X className="h-4 w-4" /></button>
            {Sidebar}
          </aside>
        </div>
      )}
      <div className="lg:pl-[17.5rem]">
        <header className="sticky top-0 z-30 px-3 pt-3">
          <div className="glass flex h-16 items-center gap-3 rounded-2xl px-4">
            <button className="grid h-10 w-10 place-items-center rounded-xl hover:bg-elev lg:hidden" onClick={() => setOpen(true)} aria-label="Open menu"><Menu className="h-5 w-5" /></button>
            <span className={cn('hidden items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium sm:flex', health?.status === 'ok' ? 'border-ok/30 bg-ok/10 text-ok' : 'border-warn/30 bg-warn/10 text-warn')}>
              <span className={cn('h-2 w-2 rounded-full', health?.status === 'ok' ? 'animate-pulse bg-ok' : 'bg-warn')} />
              {health?.status === 'ok' ? 'Live system health' : 'Checking system…'}
            </span>
            {!!totals?.broken_links && <Link to="/admin/resources?link_status=broken" className="hidden rounded-full border border-danger/30 bg-danger/10 px-3 py-1.5 text-xs font-medium text-danger md:block">{totals.broken_links} broken links</Link>}
            <div className="ml-auto flex items-center gap-1.5">
              <a href="/" target="_blank" rel="noopener" className="hidden items-center gap-1.5 rounded-xl px-3 py-2 text-sm text-muted hover:bg-elev hover:text-fg sm:flex"><ExternalLink className="h-4 w-4" /> View site</a>
              <ThemeToggle />
              <Link to="/admin/inbox" className="relative grid h-10 w-10 place-items-center rounded-xl hover:bg-elev" aria-label="Inbox">
                <Bell className="h-4 w-4" />{inboxCount > 0 && <span className="absolute right-1.5 top-1.5 grid h-4 min-w-4 place-items-center rounded-full bg-danger px-1 text-[9px] font-bold text-white">{inboxCount}</span>}
              </Link>
              <div className="ml-1 flex items-center gap-3 border-l pl-3">
                <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-accent to-accent2 text-sm font-bold text-white">{user.name[0]}</span>
                <span className="hidden leading-tight md:block"><span className="block text-sm font-semibold">{user.name}</span><span className="text-[11px] capitalize text-subtle">{user.role}</span></span>
                <button onClick={async () => { await logout(); nav('/admin/login'); }} className="grid h-9 w-9 place-items-center rounded-xl text-muted hover:bg-danger/10 hover:text-danger" aria-label="Sign out"><LogOut className="h-4 w-4" /></button>
              </div>
            </div>
          </div>
        </header>
        <main className="p-3 pb-16 sm:p-5 lg:p-6">
          <Suspense fallback={<PageLoader />}><Outlet /></Suspense>
        </main>
      </div>
    </div>
  );
}
