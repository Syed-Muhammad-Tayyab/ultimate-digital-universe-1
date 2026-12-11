import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { ArrowLeft, CheckCircle2, CircleAlert, ExternalLink, ImagePlus, Radar, Save, Trash2, X } from 'lucide-react';
import { api, ApiError } from '@/lib/api';
import type { Platform, Pricing, Resource } from '@/lib/types';
import { cn, PLATFORM_META, PLATFORMS, PRICING_META, PRICINGS, timeAgo } from '@/lib/utils';
import { slugifyClient } from '@/lib/slug';
import { useCategories } from '@/hooks/useCategories';
import { useAuth } from '@/context/auth';
import { Field, Input, Select, Spinner, Switch, Textarea } from '@/components/ui/primitives';
import { ResourceCard } from '@/components/resource/ResourceCard';
import { ImageInput, PageHeader, Panel, uploadImage } from '../components/kit';

interface Form {
  name: string; slug: string; short_description: string; overview: string;
  category_id: number | ''; subcategory_id: number | ''; also_in: number[];
  platforms: Platform[]; pricing: Pricing; website_url: string; download_url: string; docs_url: string;
  logo_url: string; brand_color: string; screenshots: string[]; tags: string[];
  is_featured: boolean; is_trending: boolean; is_editors_choice: boolean; status: 'published' | 'draft'; popularity_boost: number;
}
const EMPTY: Form = {
  name: '', slug: '', short_description: '', overview: '', category_id: '', subcategory_id: '', also_in: [], platforms: [], pricing: 'free',
  website_url: '', download_url: '', docs_url: '', logo_url: '', brand_color: '', screenshots: [], tags: [],
  is_featured: false, is_trending: false, is_editors_choice: false, status: 'published', popularity_boost: 0,
};

export default function ResourceForm() {
  const { id } = useParams();
  const isNew = !id;
  const nav = useNavigate();
  const qc = useQueryClient();
  const { isAdmin } = useAuth();
  const { data: cats } = useCategories(true);
  const [f, setF] = useState<Form>(EMPTY);
  const [err, setErr] = useState<Record<string, string>>({});
  const [tag, setTag] = useState('');
  const [alsoCat, setAlsoCat] = useState<number | ''>('');

  const { data: existing, isLoading } = useQuery({
    queryKey: ['admin', 'resource', id],
    queryFn: () => api.get<Resource>(`resources/admin/${id}`),
    enabled: !isNew,
  });
  useEffect(() => {
    if (!existing) return;
    setF({
      name: existing.name, slug: existing.slug, short_description: existing.short_description, overview: existing.overview || '',
      category_id: existing.category_id, subcategory_id: existing.subcategory_id || '', also_in: existing.also_in, platforms: existing.platforms,
      pricing: existing.pricing, website_url: existing.website_url, download_url: existing.download_url || '', docs_url: existing.docs_url || '',
      logo_url: existing.logo_url || '', brand_color: existing.brand_color || '', screenshots: existing.screenshots, tags: existing.tags, is_featured: existing.is_featured,
      is_trending: existing.is_trending, is_editors_choice: existing.is_editors_choice, status: existing.status, popularity_boost: existing.popularity_boost,
    });
  }, [existing]);

  const set = <K extends keyof Form>(k: K, v: Form[K]) => setF((s) => ({ ...s, [k]: v }));
  const cat = cats?.find((c) => c.id === f.category_id);
  const allSubs = useMemo(() => (cats || []).flatMap((c) => c.subcategories.map((s) => ({ ...s, category_name: c.name, category_id: c.id }))), [cats]);

  const save = useMutation({
    mutationFn: () => {
      const body = { ...f, subcategory_id: f.subcategory_id || null, download_url: f.download_url || null, docs_url: f.docs_url || null, logo_url: f.logo_url || null, brand_color: f.brand_color || null, slug: f.slug || null };
      return isNew ? api.post<Resource>('resources', body) : api.put<Resource>(`resources/${id}`, body);
    },
    onSuccess: (r) => {
      toast.success(isNew ? 'Resource created' : 'Changes saved');
      setErr({});
      qc.invalidateQueries({ queryKey: ['admin'] }); qc.invalidateQueries({ queryKey: ['resources'] }); qc.invalidateQueries({ queryKey: ['home'] }); qc.invalidateQueries({ queryKey: ['resource'] });
      if (isNew) nav(`/admin/resources/${r.id}`, { replace: true });
    },
    onError: (e: Error) => { if (e instanceof ApiError && e.fields) setErr(e.fields); toast.error(e.message); },
  });
  const verify = useMutation({
    mutationFn: () => api.post<{ link_status: string; link_status_detail: string }>(`resources/${id}/verify`),
    onSuccess: (r) => { toast[r.link_status === 'ok' ? 'success' : 'error'](`Links ${r.link_status}: ${r.link_status_detail}`); qc.invalidateQueries({ queryKey: ['admin', 'resource', id] }); },
  });
  const del = useMutation({
    mutationFn: () => api.del(`resources/${id}`),
    onSuccess: () => { toast.success('Resource deleted'); qc.invalidateQueries({ queryKey: ['admin'] }); nav('/admin/resources'); },
  });

  const addTag = () => {
    const t = tag.trim().toLowerCase();
    if (t && !f.tags.includes(t) && f.tags.length < 15) set('tags', [...f.tags, t]);
    setTag('');
  };
  const addShot = async (file?: File) => {
    if (!file) return;
    try { const url = await uploadImage(file); set('screenshots', [...f.screenshots, url]); toast.success('Screenshot uploaded'); } catch (e) { toast.error((e as Error).message); }
  };

  const preview: Resource = {
    ...(existing || ({} as Resource)), id: existing?.id || 0, name: f.name || 'Resource name', slug: f.slug || 'preview',
    short_description: f.short_description || 'Short description appears here.', platforms: f.platforms, pricing: f.pricing,
    website_url: f.website_url || 'https://example.com', logo_url: f.logo_url || null, brand_color: f.brand_color || null, download_url: f.download_url || null,
    category_name: cat?.name || 'Category', category_color: cat?.color || '#8b5cf6', subcategory_name: cat?.subcategories.find((s) => s.id === f.subcategory_id)?.name || null,
    is_featured: f.is_featured, is_trending: f.is_trending, is_editors_choice: f.is_editors_choice, clicks: existing?.clicks || 0, tags: f.tags,
  } as Resource;

  if (!isNew && isLoading) return <Spinner className="h-6 w-6" />;
  return (
    <>
      <Link to="/admin/resources" className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted hover:text-fg"><ArrowLeft className="h-4 w-4" /> All resources</Link>
      <PageHeader title={isNew ? 'Add a resource' : `Edit ${existing?.name}`} text={isNew ? 'Only use official websites and authorised download pages.' : `Last updated ${timeAgo(existing?.updated_at)}`}
        actions={<>
          {!isNew && <a href={`/resource/${existing?.slug}?preview=1`} target="_blank" rel="noopener" className="btn-ghost"><ExternalLink className="h-4 w-4" /> View</a>}
          {!isNew && isAdmin && <button className="btn-danger" onClick={() => confirm('Delete this resource permanently?') && del.mutate()}><Trash2 className="h-4 w-4" /></button>}
          <button className="btn-primary" onClick={() => save.mutate()} disabled={save.isPending}>{save.isPending ? <Spinner /> : <Save className="h-4 w-4" />}{isNew ? 'Create resource' : 'Save changes'}</button>
        </>} />

      <form className="grid gap-6 xl:grid-cols-[1fr_360px]" onSubmit={(e) => { e.preventDefault(); save.mutate(); }}>
        <div className="space-y-6">
          <Panel title="Basics">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Name *" error={err.name}><Input value={f.name} onChange={(e) => set('name', e.target.value)} invalid={!!err.name} /></Field>
              <Field label="Slug" error={err.slug} hint={`/resource/${f.slug || slugifyClient(f.name) || '…'}`}><Input value={f.slug} placeholder={slugifyClient(f.name)} onChange={(e) => set('slug', e.target.value)} /></Field>
              <Field label="Short description *" className="sm:col-span-2" error={err.short_description} hint={`${f.short_description.length}/300`}><Textarea rows={2} maxLength={300} value={f.short_description} onChange={(e) => set('short_description', e.target.value)} invalid={!!err.short_description} /></Field>
              <Field label="Detailed overview" className="sm:col-span-2" hint="Plain text. Line breaks are preserved."><Textarea rows={7} maxLength={8000} value={f.overview} onChange={(e) => set('overview', e.target.value)} /></Field>
            </div>
          </Panel>

          <Panel title="Classification">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Main category *" error={err.category_id}>
                <Select value={f.category_id} onChange={(e) => setF((s) => ({ ...s, category_id: e.target.value ? Number(e.target.value) : '', subcategory_id: '' }))}>
                  <option value="">Choose a category</option>{cats?.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </Select>
              </Field>
              <Field label="Subcategory" error={err.subcategory_id}>
                <Select value={f.subcategory_id} disabled={!cat} onChange={(e) => set('subcategory_id', e.target.value ? Number(e.target.value) : '')}>
                  <option value="">None</option>{cat?.subcategories.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                </Select>
              </Field>
              <div className="sm:col-span-2">
                <span className="label">Also list in (other subcategories)</span>
                <div className="flex flex-wrap gap-2">
                  {f.also_in.map((sid) => { const s = allSubs.find((x) => x.id === sid); return s && (
                    <span key={sid} className="chip chip-active">{s.name} <span className="text-subtle">· {s.category_name}</span><button type="button" onClick={() => set('also_in', f.also_in.filter((x) => x !== sid))} aria-label="Remove"><X className="h-3 w-3" /></button></span>
                  ); })}
                </div>
                <div className="mt-2 flex gap-2">
                  <Select className="h-10" value={alsoCat} onChange={(e) => setAlsoCat(e.target.value ? Number(e.target.value) : '')}><option value="">Category…</option>{cats?.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</Select>
                  <Select className="h-10" value="" disabled={!alsoCat} onChange={(e) => { const v = Number(e.target.value); if (v && !f.also_in.includes(v) && v !== f.subcategory_id) set('also_in', [...f.also_in, v]); }}>
                    <option value="">Add subcategory…</option>{cats?.find((c) => c.id === alsoCat)?.subcategories.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                  </Select>
                </div>
              </div>
              <div className="sm:col-span-2">
                <span className="label">Tags</span>
                <div className="flex flex-wrap items-center gap-2 rounded-xl border bg-bg/60 p-2">
                  {f.tags.map((t) => <span key={t} className="chip h-7">{t}<button type="button" onClick={() => set('tags', f.tags.filter((x) => x !== t))} aria-label={`Remove ${t}`}><X className="h-3 w-3" /></button></span>)}
                  <input value={tag} onChange={(e) => setTag(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); addTag(); } }} onBlur={addTag}
                    placeholder="Type and press Enter" className="h-7 min-w-40 flex-1 bg-transparent px-1 text-sm outline-none" />
                </div>
              </div>
            </div>
          </Panel>

          <Panel title="Official links">
            <div className="grid gap-4">
              <Field label="Official website *" error={err.website_url}><Input type="url" placeholder="https://" value={f.website_url} onChange={(e) => set('website_url', e.target.value)} invalid={!!err.website_url} /></Field>
              <Field label="Official download page" error={err.download_url} hint="Never link to mirrors, cracked or repackaged installers."><Input type="url" placeholder="https://" value={f.download_url} onChange={(e) => set('download_url', e.target.value)} invalid={!!err.download_url} /></Field>
              <Field label="Documentation" error={err.docs_url}><Input type="url" placeholder="https://" value={f.docs_url} onChange={(e) => set('docs_url', e.target.value)} /></Field>
              {!isNew && existing && (
                <div className="flex flex-wrap items-center gap-3 rounded-xl border p-3 text-sm">
                  {existing.link_status === 'ok' ? <CheckCircle2 className="h-4 w-4 text-ok" /> : <CircleAlert className={cn('h-4 w-4', existing.link_status === 'broken' ? 'text-danger' : 'text-subtle')} />}
                  <span>{existing.last_verified_at ? `Verified ${timeAgo(existing.last_verified_at)} — ${existing.link_status_detail}` : 'Links not verified yet'}</span>
                  <button type="button" className="btn-ghost ml-auto h-9" onClick={() => verify.mutate()} disabled={verify.isPending}>{verify.isPending ? <Spinner /> : <Radar className="h-4 w-4" />}Verify now</button>
                </div>
              )}
            </div>
          </Panel>

          <Panel title="Media">
            <div className="space-y-5">
              <ImageInput label="Logo / icon (optional — the official favicon is used otherwise)" value={f.logo_url} onChange={(v) => set('logo_url', v)} aspect="aspect-square" />
              <div>
                <label className="label" htmlFor="brand_color">Brand colour (tints the logo tile and detail-page banner)</label>
                <div className="flex items-center gap-2">
                  <input type="color" aria-label="Pick brand colour" value={/^#[0-9a-f]{6}$/i.test(f.brand_color) ? f.brand_color : '#7c3aed'}
                    onChange={(e) => set('brand_color', e.target.value.toUpperCase())} className="h-11 w-14 cursor-pointer rounded-xl border bg-surface p-1" />
                  <input id="brand_color" className="input font-mono uppercase" placeholder="#557C94 — leave empty for none" maxLength={7}
                    value={f.brand_color} onChange={(e) => set('brand_color', e.target.value.trim())} />
                  {f.brand_color && <button type="button" className="btn-ghost" onClick={() => set('brand_color', '')}>Clear</button>}
                </div>
              </div>
              <div>
                <span className="label">Screenshots</span>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {f.screenshots.map((s, i) => (
                    <div key={s} className="group relative aspect-video overflow-hidden rounded-xl border">
                      <img src={s} alt="" className="h-full w-full object-cover" />
                      <button type="button" onClick={() => set('screenshots', f.screenshots.filter((_, j) => j !== i))} className="absolute right-1.5 top-1.5 grid h-7 w-7 place-items-center rounded-lg bg-black/70 text-white opacity-0 group-hover:opacity-100" aria-label="Remove screenshot"><X className="h-3.5 w-3.5" /></button>
                    </div>
                  ))}
                  {f.screenshots.length < 10 && (
                    <label className="grid aspect-video cursor-pointer place-items-center rounded-xl border border-dashed text-muted hover:border-accent/60">
                      <span className="flex flex-col items-center gap-1 text-xs"><ImagePlus className="h-5 w-5" />Upload</span>
                      <input type="file" accept="image/png,image/jpeg,image/webp,image/gif" className="hidden" onChange={(e) => { addShot(e.target.files?.[0]); e.target.value = ''; }} />
                    </label>
                  )}
                </div>
              </div>
            </div>
          </Panel>
        </div>

        <div className="space-y-6">
          <Panel title="Publishing">
            <div className="space-y-4 text-sm">
              <div className="flex items-center justify-between"><span>Published</span><Switch checked={f.status === 'published'} onChange={(v) => set('status', v ? 'published' : 'draft')} label="Published" /></div>
              <div className="flex items-center justify-between"><span>Featured</span><Switch checked={f.is_featured} onChange={(v) => set('is_featured', v)} label="Featured" /></div>
              <div className="flex items-center justify-between"><span>Trending</span><Switch checked={f.is_trending} onChange={(v) => set('is_trending', v)} label="Trending" /></div>
              <div className="flex items-center justify-between"><span>Editor’s choice</span><Switch checked={f.is_editors_choice} onChange={(v) => set('is_editors_choice', v)} label="Editor's choice" /></div>
              <Field label="Popularity boost (0–1000)" hint="Editorial weight added to the popularity ranking."><Input type="number" min={0} max={1000} value={f.popularity_boost} onChange={(e) => set('popularity_boost', Number(e.target.value))} /></Field>
            </div>
          </Panel>
          <Panel title="Pricing & platforms">
            <span className="label">Resource type</span>
            <div className="grid grid-cols-2 gap-2">{PRICINGS.map((p) => <button type="button" key={p} onClick={() => set('pricing', p)} className={cn('chip justify-center', f.pricing === p && 'chip-active')}>{PRICING_META[p].label}</button>)}</div>
            <span className="label mt-5">Platforms</span>
            <div className="grid grid-cols-3 gap-2">{PLATFORMS.map((p) => <button type="button" key={p} onClick={() => set('platforms', f.platforms.includes(p) ? f.platforms.filter((x) => x !== p) : [...f.platforms, p])} className={cn('chip justify-center', f.platforms.includes(p) && 'chip-active')}>{PLATFORM_META[p].label}</button>)}</div>
          </Panel>
          <div className="xl:sticky xl:top-24">
            <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-subtle">Live card preview</div>
            <div className="pointer-events-none"><ResourceCard r={preview} /></div>
          </div>
        </div>
      </form>
    </>
  );
}
