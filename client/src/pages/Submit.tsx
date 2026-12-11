import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { toast } from 'sonner';
import { CheckCircle2, Send } from 'lucide-react';
import { api, ApiError } from '@/lib/api';
import type { Platform, Pricing } from '@/lib/types';
import { cn, PLATFORM_META, PLATFORMS, PRICING_META, PRICINGS } from '@/lib/utils';
import { useAuth } from '@/context/auth';
import { useCategories } from '@/hooks/useCategories';
import { Seo } from '@/components/ui/Seo';
import { Field, Input, Select, Spinner, Textarea } from '@/components/ui/primitives';

export default function Submit() {
  const { user } = useAuth();
  const { data: cats } = useCategories();
  const [f, setF] = useState({ name: '', website_url: '', download_url: '', category_id: '', pricing: '' as Pricing | '', platforms: [] as Platform[], description: '', email: '', company_site: '' });
  const [err, setErr] = useState<Record<string, string>>({});
  const [done, setDone] = useState(false);
  const m = useMutation({
    mutationFn: () => api.post('community/submissions', { ...f, category_id: f.category_id || null, pricing: f.pricing || null, download_url: f.download_url || null, email: f.email || null, company_site: f.company_site || undefined }),
    onSuccess: () => { setDone(true); toast.success('Submission received!'); },
    onError: (e: Error) => { if (e instanceof ApiError) setErr(e.fields || {}); toast.error(e.message); },
  });

  if (done) return (
    <div className="container grid min-h-[60vh] place-items-center py-16 text-center">
      <div><CheckCircle2 className="mx-auto h-14 w-14 text-ok" /><h1 className="mt-5 text-3xl font-semibold">Thanks for contributing!</h1>
        <p className="mt-3 max-w-md text-muted">Our editors will verify the official links and review your suggestion. Approved resources usually appear within a few days.</p>
        <div className="mt-8 flex justify-center gap-3"><button className="btn-ghost" onClick={() => { setDone(false); setF({ ...f, name: '', website_url: '', download_url: '', description: '' }); }}>Submit another</button><Link to="/" className="btn-primary">Back home</Link></div></div>
    </div>
  );

  return (
    <>
      <Seo title="Submit a resource" description="Suggest software, a game or an online tool for the directory." />
      <div className="container grid gap-12 py-14 lg:grid-cols-[1fr_1.4fr]">
        <div>
          <div className="eyebrow mb-3"><Send className="h-3.5 w-3.5" /> Contribute</div>
          <h1 className="text-4xl font-semibold sm:text-5xl">Suggest a resource</h1>
          <p className="mt-4 text-muted">Know a great tool that belongs in the universe? Send it in. Every submission is reviewed by an editor before it goes live.</p>
          <ul className="mt-8 space-y-3 text-sm text-muted">
            {['Use the official website — not a mirror, review site or download portal.', 'Only submit software you could legally download from its publisher.', 'Describe what it does and who it’s for in a sentence or two.'].map((t) => (
              <li key={t} className="flex gap-3"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-accent" />{t}</li>
            ))}
          </ul>
        </div>
        <form className="card space-y-5 p-6 sm:p-8" onSubmit={(e) => { e.preventDefault(); m.mutate(); }}>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Resource name *" error={err.name}><Input value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} invalid={!!err.name} required /></Field>
            <Field label="Category"><Select value={f.category_id} onChange={(e) => setF({ ...f, category_id: e.target.value })}><option value="">Not sure</option>{cats?.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</Select></Field>
          </div>
          <Field label="Official website *" error={err.website_url}><Input type="url" placeholder="https://" value={f.website_url} onChange={(e) => setF({ ...f, website_url: e.target.value })} invalid={!!err.website_url} required /></Field>
          <Field label="Official download page" error={err.download_url} hint="Optional — only if the publisher provides one."><Input type="url" placeholder="https://" value={f.download_url} onChange={(e) => setF({ ...f, download_url: e.target.value })} /></Field>
          <div>
            <span className="label">Pricing</span>
            <div className="flex flex-wrap gap-2">{PRICINGS.map((p) => <button type="button" key={p} onClick={() => setF({ ...f, pricing: f.pricing === p ? '' : p })} className={cn('chip', f.pricing === p && 'chip-active')}>{PRICING_META[p].label}</button>)}</div>
          </div>
          <div>
            <span className="label">Platforms</span>
            <div className="flex flex-wrap gap-2">{PLATFORMS.map((p) => <button type="button" key={p} onClick={() => setF({ ...f, platforms: f.platforms.includes(p) ? f.platforms.filter((x) => x !== p) : [...f.platforms, p] })} className={cn('chip', f.platforms.includes(p) && 'chip-active')}>{PLATFORM_META[p].label}</button>)}</div>
          </div>
          <Field label="Description *" error={err.description}><Textarea rows={5} maxLength={1000} value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} invalid={!!err.description} /></Field>
          {!user && <Field label="Your email" hint="Optional — we’ll let you know when it’s approved." error={err.email}><Input type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></Field>}
          <input className="hidden" tabIndex={-1} autoComplete="off" aria-hidden value={f.company_site} onChange={(e) => setF({ ...f, company_site: e.target.value })} />
          <button className="btn-primary h-12 w-full" disabled={m.isPending}>{m.isPending && <Spinner />}Submit for review</button>
        </form>
      </div>
    </>
  );
}
