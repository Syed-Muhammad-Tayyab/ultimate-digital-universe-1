import { useEffect, useRef, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useMutation, useQuery } from '@tanstack/react-query';
import { toast } from 'sonner';
import { FolderHeart, Heart, History, KeyRound } from 'lucide-react';
import { api, ApiError } from '@/lib/api';
import type { Collection, Resource, User } from '@/lib/types';
import { formatDate } from '@/lib/utils';
import { useAuth } from '@/context/auth';
import { encodeTheme, useTheme } from '@/context/theme';
import { ThemePanel } from '@/components/layout/ThemeToggle';
import { useLibrary } from '@/context/library';
import { Seo } from '@/components/ui/Seo';
import { Field, Input, Spinner, Textarea } from '@/components/ui/primitives';
import { ResourceCard } from '@/components/resource/ResourceCard';

export default function Profile() {
  const { user, setUser, loading } = useAuth();
  const { mode, accent } = useTheme();
  const { favoriteIds } = useLibrary();
  const [p, setP] = useState({ name: user?.name || '', bio: user?.bio || '' });
  const [pw, setPw] = useState({ currentPassword: '', newPassword: '' });
  const [pwErr, setPwErr] = useState<Record<string, string>>({});
  const cols = useQuery({ queryKey: ['collections', 'mine'], queryFn: () => api.get<Collection[]>('me/collections'), enabled: !!user });
  const recent = useQuery({ queryKey: ['recent', 'server'], queryFn: () => api.get<Resource[]>('me/recent'), enabled: !!user });

  const saveProfile = useMutation({
    mutationFn: () => api.put<{ user: User }>('auth/me', p),
    onSuccess: ({ user: u }) => { setUser(u); toast.success('Profile updated'); },
    onError: (e: Error) => toast.error(e.message),
  });
  const savePw = useMutation({
    mutationFn: () => api.put('auth/me/password', pw),
    onSuccess: () => { toast.success('Password changed'); setPw({ currentPassword: '', newPassword: '' }); setPwErr({}); },
    onError: (e: Error) => { if (e instanceof ApiError && e.fields) setPwErr(e.fields); toast.error(e.message); },
  });
  // Save theme changes made on this page to the account
  const themeKey = encodeTheme(mode, accent);
  const firstTheme = useRef(themeKey);
  useEffect(() => {
    if (!user || themeKey === firstTheme.current) return;
    firstTheme.current = themeKey;
    api.put('auth/me', { theme: themeKey }).catch(() => {});
  }, [themeKey, user]);

  if (loading) return null;
  if (!user) return <Navigate to="/login" state={{ from: '/profile' }} replace />;

  return (
    <>
      <Seo title="Your profile" noindex />
      <div className="container py-14">
        <div className="flex flex-wrap items-center gap-5">
          <span className="grid h-20 w-20 place-items-center rounded-3xl bg-gradient-to-br from-accent to-accent2 font-display text-3xl font-bold text-white">{user.name[0]}</span>
          <div>
            <h1 className="text-3xl font-semibold">{user.name}</h1>
            <p className="text-sm text-muted">{user.email} · member since {formatDate(user.created_at)}</p>
          </div>
          <div className="ml-auto flex gap-3">
            <Stat icon={<Heart className="h-4 w-4" />} n={favoriteIds.size} label="Favourites" to="/favorites" />
            <Stat icon={<FolderHeart className="h-4 w-4" />} n={cols.data?.length ?? 0} label="Collections" to="/collections?tab=mine" />
          </div>
        </div>

        <div className="mt-12 grid gap-6 lg:grid-cols-3">
          <form className="card space-y-4 p-6 lg:col-span-2" onSubmit={(e) => { e.preventDefault(); saveProfile.mutate(); }}>
            <h2 className="text-lg font-semibold">Profile</h2>
            <Field label="Name"><Input value={p.name} onChange={(e) => setP({ ...p, name: e.target.value })} /></Field>
            <Field label="Bio" hint="Shown on your public collections."><Textarea rows={3} maxLength={280} value={p.bio} onChange={(e) => setP({ ...p, bio: e.target.value })} /></Field>
            <button className="btn-primary" disabled={saveProfile.isPending}>{saveProfile.isPending && <Spinner />}Save profile</button>
          </form>
          <div className="card p-6">
            <h2 className="text-lg font-semibold">Appearance</h2>
            <p className="mt-1 text-sm text-muted">Light or dark, plus 12 colours. Saved to your account.</p>
            <ThemePanel className="mt-4" />
          </div>
          <form className="card space-y-4 p-6 lg:col-span-2" onSubmit={(e) => { e.preventDefault(); savePw.mutate(); }}>
            <h2 className="flex items-center gap-2 text-lg font-semibold"><KeyRound className="h-4 w-4" />Change password</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Current password" error={pwErr.currentPassword}><Input type="password" autoComplete="current-password" value={pw.currentPassword} onChange={(e) => setPw({ ...pw, currentPassword: e.target.value })} /></Field>
              <Field label="New password" error={pwErr.newPassword}><Input type="password" autoComplete="new-password" value={pw.newPassword} onChange={(e) => setPw({ ...pw, newPassword: e.target.value })} /></Field>
            </div>
            <button className="btn-ghost" disabled={savePw.isPending || !pw.currentPassword || !pw.newPassword}>{savePw.isPending && <Spinner />}Update password</button>
          </form>
        </div>

        {!!recent.data?.length && (
          <section className="mt-12">
            <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold"><History className="h-4 w-4" /> Recently viewed on your account</h2>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{recent.data.slice(0, 8).map((r) => <ResourceCard key={r.id} r={r} variant="compact" />)}</div>
          </section>
        )}
      </div>
    </>
  );
}

function Stat({ icon, n, label, to }: { icon: React.ReactNode; n: number; label: string; to: string }) {
  return <Link to={to} className="card flex items-center gap-3 px-4 py-3 hover:border-accent/40"><span className="text-accent">{icon}</span><span><span className="block font-display text-xl font-semibold">{n}</span><span className="text-xs text-muted">{label}</span></span></Link>;
}
