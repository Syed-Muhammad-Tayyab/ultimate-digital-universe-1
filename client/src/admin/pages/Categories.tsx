import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { ArrowDown, ArrowUp, Eye, EyeOff, Pencil, Plus, Save, Trash2 } from 'lucide-react';
import { api, ApiError } from '@/lib/api';
import type { Category } from '@/lib/types';
import { useCategories } from '@/hooks/useCategories';
import { CategoryIcon, ICON_NAMES } from '@/lib/icons';
import { cn, slugifyClient } from '@/lib/slug';
import { useAuth } from '@/context/auth';
import { Field, Input, Modal, Spinner, Switch, Textarea } from '@/components/ui/primitives';
import { ImageInput, PageHeader, Panel, td, th } from '../components/kit';

type Form = Omit<Category, 'id' | 'resource_count' | 'subcategories' | 'subcategory_count'> & { id?: number };
const EMPTY: Form = { name: '', slug: '', tagline: '', description: '', icon: 'Sparkles', color: '#8b5cf6', image_url: '', image_credit: '', is_visible: true, display_order: 0, seo_title: '', seo_description: '' };

export default function AdminCategories() {
  const { isAdmin } = useAuth();
  const qc = useQueryClient();
  const { data, isLoading } = useCategories(true);
  const [order, setOrder] = useState<Category[]>([]);
  const [dirty, setDirty] = useState(false);
  const [form, setForm] = useState<Form | null>(null);
  const [err, setErr] = useState<Record<string, string>>({});
  useEffect(() => { if (data) { setOrder(data); setDirty(false); } }, [data]);
  const refresh = () => { qc.invalidateQueries({ queryKey: ['categories'] }); qc.invalidateQueries({ queryKey: ['home'] }); };

  const save = useMutation({
    mutationFn: (f: Form) => (f.id ? api.put(`categories/${f.id}`, f) : api.post('categories', f)),
    onSuccess: () => { toast.success('Category saved'); setForm(null); setErr({}); refresh(); },
    onError: (e: Error) => { if (e instanceof ApiError && e.fields) setErr(e.fields); toast.error(e.message); },
  });
  const visibility = useMutation({
    mutationFn: (c: Category) => api.patch(`categories/${c.id}/visibility`, { is_visible: !c.is_visible }),
    onSuccess: refresh,
  });
  const del = useMutation({
    mutationFn: (c: Category) => api.del(`categories/${c.id}`),
    onSuccess: () => { toast.success('Category deleted'); refresh(); },
    onError: (e: Error) => toast.error(e.message),
  });
  const saveOrder = useMutation({
    mutationFn: () => api.put('categories/order/bulk', { ids: order.map((c) => c.id) }),
    onSuccess: () => { toast.success('Display order saved'); refresh(); },
  });
  const move = (i: number, d: -1 | 1) => {
    const j = i + d; if (j < 0 || j >= order.length) return;
    const next = [...order]; [next[i], next[j]] = [next[j], next[i]]; setOrder(next); setDirty(true);
  };
  const set = <K extends keyof Form>(k: K, v: Form[K]) => setForm((f) => (f ? { ...f, [k]: v } : f));

  return (
    <>
      <PageHeader title="Categories" text={`${data?.length ?? 0} categories. Reorder with the arrows, then save.`}
        actions={<>{dirty && <button className="btn-ghost" onClick={() => saveOrder.mutate()} disabled={saveOrder.isPending}><Save className="h-4 w-4" /> Save order</button>}<button className="btn-primary" onClick={() => { setErr({}); setForm({ ...EMPTY, display_order: (data?.length || 0) + 1 }); }}><Plus className="h-4 w-4" /> New category</button></>} />
      <Panel pad={false}>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-sm">
            <thead className="border-b"><tr><th className={th}>Order</th><th className={th}>Category</th><th className={th}>Slug</th><th className={th}>Resources</th><th className={th}>Subcats</th><th className={th}>Visible</th><th className={cn(th, 'text-right')}>Actions</th></tr></thead>
            <tbody className="divide-y">
              {isLoading ? <tr><td className={td} colSpan={7}><Spinner /></td></tr> : order.map((c, i) => (
                <tr key={c.id} className={cn('transition hover:bg-elev/40', !c.is_visible && 'opacity-60')}>
                  <td className={td}><div className="flex items-center gap-1"><span className="w-6 font-mono text-xs text-subtle">{i + 1}</span>
                    <button onClick={() => move(i, -1)} className="rounded p-1 hover:bg-elev" aria-label="Move up"><ArrowUp className="h-3.5 w-3.5" /></button>
                    <button onClick={() => move(i, 1)} className="rounded p-1 hover:bg-elev" aria-label="Move down"><ArrowDown className="h-3.5 w-3.5" /></button></div></td>
                  <td className={td}><div className="flex items-center gap-3">
                    <span className="grid h-9 w-9 place-items-center rounded-xl" style={{ background: `${c.color}22` }}><CategoryIcon name={c.icon} className="h-4 w-4" style={{ color: c.color }} /></span>
                    <span><span className="block font-medium">{c.name}</span><span className="line-clamp-1 text-xs text-subtle">{c.tagline}</span></span></div></td>
                  <td className={cn(td, 'font-mono text-xs text-muted')}>{c.slug}</td>
                  <td className={td}>{c.resource_count}</td>
                  <td className={td}><Link to={`/admin/subcategories?category=${c.id}`} className="text-accent hover:underline">{c.subcategories.length}</Link></td>
                  <td className={td}><Switch checked={c.is_visible} onChange={() => visibility.mutate(c)} label="Visible" /></td>
                  <td className={cn(td, 'text-right')}>
                    <div className="inline-flex gap-1">
                      <a href={`/category/${c.slug}`} target="_blank" rel="noopener" className="rounded-lg p-2 hover:bg-elev" title="View">{c.is_visible ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}</a>
                      <button onClick={() => { setErr({}); const { subcategories: _s, resource_count: _r, ...rest } = c; void _s; void _r; setForm({ ...EMPTY, ...rest }); }} className="rounded-lg p-2 hover:bg-elev" title="Edit"><Pencil className="h-4 w-4" /></button>
                      {isAdmin && <button onClick={() => confirm(`Delete “${c.name}”? This also deletes its subcategories.`) && del.mutate(c)} className="rounded-lg p-2 text-danger hover:bg-danger/10" title="Delete"><Trash2 className="h-4 w-4" /></button>}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>

      <Modal open={!!form} onClose={() => setForm(null)} title={form?.id ? `Edit “${form.name}”` : 'New category'} wide
        footer={<><button className="btn-ghost" onClick={() => setForm(null)}>Cancel</button><button className="btn-primary" disabled={save.isPending} onClick={() => form && save.mutate(form)}>{save.isPending && <Spinner />}Save category</button></>}>
        {form && (
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Name *" error={err.name}><Input value={form.name} onChange={(e) => set('name', e.target.value)} invalid={!!err.name} /></Field>
            <Field label="Slug" hint={`URL: /category/${form.slug || slugifyClient(form.name) || '…'}`} error={err.slug}><Input value={form.slug} onChange={(e) => set('slug', e.target.value)} placeholder={slugifyClient(form.name)} /></Field>
            <Field label="Tagline" className="sm:col-span-2"><Input value={form.tagline || ''} onChange={(e) => set('tagline', e.target.value)} maxLength={160} /></Field>
            <Field label="Description" className="sm:col-span-2"><Textarea rows={3} value={form.description || ''} onChange={(e) => set('description', e.target.value)} /></Field>
            <div className="sm:col-span-2">
              <span className="label">Icon</span>
              <div className="flex flex-wrap gap-1.5">
                {ICON_NAMES.map((n) => (
                  <button type="button" key={n} title={n} onClick={() => set('icon', n)} className={cn('grid h-10 w-10 place-items-center rounded-xl border', form.icon === n ? 'border-accent bg-accent/15' : 'hover:bg-elev')}>
                    <CategoryIcon name={n} className="h-4 w-4" style={{ color: form.color }} />
                  </button>
                ))}
              </div>
            </div>
            <Field label="Accent colour" error={err.color}>
              <div className="flex gap-2"><input type="color" value={form.color} onChange={(e) => set('color', e.target.value)} className="h-11 w-14 cursor-pointer rounded-xl border bg-transparent" aria-label="Pick colour" /><Input value={form.color} onChange={(e) => set('color', e.target.value)} /></div>
            </Field>
            <Field label="Display order"><Input type="number" min={0} value={form.display_order} onChange={(e) => set('display_order', Number(e.target.value))} /></Field>
            <div className="sm:col-span-2"><ImageInput label="Cover image" value={form.image_url} onChange={(v) => set('image_url', v)} /></div>
            <Field label="Image credit"><Input value={form.image_credit || ''} onChange={(e) => set('image_credit', e.target.value)} placeholder="Photographer / Unsplash" /></Field>
            <label className="flex items-center gap-3 self-end pb-3 text-sm"><Switch checked={form.is_visible} onChange={(v) => set('is_visible', v)} label="Visible" /> Visible on the website</label>
            <div className="sm:col-span-2 border-t pt-4 text-xs font-semibold uppercase tracking-wider text-subtle">SEO</div>
            <Field label="SEO title" className="sm:col-span-2"><Input value={form.seo_title || ''} onChange={(e) => set('seo_title', e.target.value)} maxLength={160} /></Field>
            <Field label="SEO description" className="sm:col-span-2" hint={`${(form.seo_description || '').length}/300`}><Textarea rows={2} maxLength={300} value={form.seo_description || ''} onChange={(e) => set('seo_description', e.target.value)} /></Field>
          </div>
        )}
      </Modal>
    </>
  );
}
