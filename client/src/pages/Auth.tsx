import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { Eye, EyeOff, LockKeyhole, ShieldCheck } from 'lucide-react';
import { ApiError } from '@/lib/api';
import { useAuth } from '@/context/auth';
import { Seo } from '@/components/ui/Seo';
import { Field, Input, Spinner } from '@/components/ui/primitives';
import { LogoMark } from '@/components/layout/Logo';

type Mode = 'login' | 'register' | 'admin';

export function AuthPage({ mode }: { mode: Mode }) {
  const { login, register } = useAuth();
  const nav = useNavigate();
  const loc = useLocation() as { state?: { from?: string } };
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [show, setShow] = useState(false);
  const [err, setErr] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const isAdmin = mode === 'admin';

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true); setErr({});
    try {
      const user = mode === 'register' ? await register(form.name, form.email, form.password) : await login(form.email, form.password, isAdmin);
      toast.success(mode === 'register' ? `Welcome aboard, ${user.name.split(' ')[0]}!` : `Welcome back, ${user.name.split(' ')[0]}`);
      nav(loc.state?.from || (isAdmin ? '/admin' : '/'), { replace: true });
    } catch (e) {
      if (e instanceof ApiError) { setErr(e.fields || { _: e.message }); if (!e.fields) toast.error(e.message); }
    } finally { setBusy(false); }
  };

  const title = mode === 'register' ? 'Create your account' : isAdmin ? 'Admin sign in' : 'Welcome back';
  return (
    <>
      <Seo title={title} noindex />
      <div className="relative grid min-h-[calc(100vh-6rem)] place-items-center overflow-hidden px-4 py-16">
        <div className="grid-bg absolute inset-0 opacity-50" />
        <div className="absolute left-1/2 top-1/3 h-96 w-96 -translate-x-1/2 rounded-full bg-accent/20 blur-[120px]" />
        <div className="glass relative w-full max-w-md rounded-3xl p-8 sm:p-10">
          <div className="flex flex-col items-center text-center">
            {isAdmin ? <span className="neu grid h-14 w-14 place-items-center rounded-2xl text-accent"><LockKeyhole className="h-6 w-6" /></span> : <LogoMark className="h-14 w-14" />}
            <h1 className="mt-5 text-2xl font-semibold">{title}</h1>
            <p className="mt-2 text-sm text-muted">
              {mode === 'register' ? 'Sync favourites, build collections and submit tools.' : isAdmin ? 'Restricted area for editors and administrators.' : 'Sign in to sync your library across devices.'}
            </p>
          </div>
          <form onSubmit={submit} className="mt-8 space-y-4" noValidate>
            {mode === 'register' && (
              <Field label="Full name" error={err.name}><Input autoComplete="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} invalid={!!err.name} required /></Field>
            )}
            <Field label="Email" error={err.email}><Input type="email" autoComplete="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} invalid={!!err.email} required /></Field>
            <Field label="Password" error={err.password} hint={mode === 'register' ? 'At least 8 characters with a letter and a number.' : undefined}>
              <div className="relative">
                <Input type={show ? 'text' : 'password'} autoComplete={mode === 'register' ? 'new-password' : 'current-password'} value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })} invalid={!!err.password} className="pr-11" required />
                <button type="button" onClick={() => setShow((v) => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-subtle hover:text-fg" aria-label={show ? 'Hide password' : 'Show password'}>
                  {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </Field>
            {err._ && <p className="rounded-xl border border-danger/30 bg-danger/10 px-3 py-2 text-sm text-danger">{err._}</p>}
            <button className="btn-primary h-12 w-full text-base" disabled={busy}>{busy && <Spinner />}{mode === 'register' ? 'Create account' : 'Sign in'}</button>
          </form>
          <p className="mt-6 text-center text-sm text-muted">
            {mode === 'register' ? <>Already have an account? <Link to="/login" className="font-semibold text-accent">Sign in</Link></>
              : isAdmin ? <Link to="/" className="font-semibold text-accent">← Back to the website</Link>
              : <>New here? <Link to="/register" className="font-semibold text-accent">Create an account</Link></>}
          </p>
          <p className="mt-6 flex items-center justify-center gap-1.5 text-[11px] text-subtle"><ShieldCheck className="h-3.5 w-3.5" /> Passwords are hashed with bcrypt. Sessions use secure httpOnly cookies.</p>
        </div>
      </div>
    </>
  );
}

export const Login = () => <AuthPage mode="login" />;
export const Register = () => <AuthPage mode="register" />;
export const AdminLogin = () => <AuthPage mode="admin" />;
