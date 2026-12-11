import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Pencil, Plus, Trash2, ExternalLink } from 'lucide-react';
import { api, ApiError } from '@/lib/api';
import type { Subcategory } from '@/lib/types';
import { useCategories } from '@/hooks/useCategories';
import { cn, slugifyClient } from '@/lib/slug';
import { Field, Input, Modal, Select, Spinner, Switch, Textarea } from '@/components/ui/primitives';
import { PageHeader, Panel, td, th } from '../components/kit';

type Form = { id?: number; category_id: number | ''; name: string; slug: string; description: string; is_visible: boolean; display_order: number };

export default function AdminSubcategories() {
  const qc = useQueryClient();
  const [sp, setSp] = useSearchParams();
  const catFilter = sp.get('category') || '';
  const [q, setQ] = useState('');
  const { data: cats } = useCategories(true);
  const { data, isLoading } = useQuery({
    queryKey: ['admin', 'subcategories', catFilter],
    queryFn: () => api.get<Subcategory[]>(`subcategories${catFilter ? `?category_id=${catFilter}` : ''}`),
  });
  const [form, setForm] = useState<Form | null>(null);
  const [err, setErr] = useState<Record<string, string>>({});
  const refresh = () => { qc.invalidateQueries({ queryKey: ['admin', 'subcategories'] }); qc.invalidateQueries({ queryKey: ['categories'] }); };

  const save = useMutation({
    mutationFn: (f: Form) => (f.id ? api.put(`subcategories/${f.id}`, f) : api.post('subcategories', f)),
    onSuccess: () => { toast.success('Subcategory saved'); setForm(null); setErr({}); refresh(); },
    onError: (e: Error) => { if (e instanceof ApiError && e.fields) setErr(e.fields); toast.error(e.message); },
  });
  const toggle = useMutation({
    mutationFn: (s: Subcategory) => api.put(`subcategories/${s.id}`, { category_id: s.category_id, name: s.name, slug: s.slug, description: s.description, is_visible: !s.is_visible, display_order: s.display_order }),
    onSuccess: refresh,
  });
  const del = useMutation({
    mutationFn: (s: Subcategory) => api.del(`subcategories/${s.id}`),
    onSuccess: () => { toast.success('Subcategory deleted'); refresh(); },
    onError: (e: Error) => toast.error(e.message),
  });
  const rows = (data || []).filter((s) => !q || s.name.toLowerCase().includes(q.toLowerCase()));
  const catSlug = (id: number) => cats?.find((c) => c.id === id)?.slug;

  return (
    <>
      <PageHeader title="Subcategories" text={`${data?.length ?? 0} subcategories${catFilter ? ' in this category' : ' across all categories'}.`}
        actions={<button className="btn-primary" onClick={() => { setErr({}); setForm({ category_id: catFilter ? Number(catFilter) : '', name: '', slug: '', description: '', is_visible: true, display_order: (data?.length || 0) + 1 }); }}><Plus className="h-4 w-4" /> New subcategory</button>} />
      <Panel pad={false}>
        <div className="flex flex-wrap gap-3 border-b p-4">
          <Select value={catFilter} onChange={(e) => setSp(e.target.value ? { category: e.target.value } : {})} className="h-10 w-64">
            <option value="">All categories</option>{cats?.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </Select>
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Filter by name…" className="h-10 w-56" />
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-sm">
            <thead className="border-b"><tr><th className={th}>Name</th><th className={th}>Category</th><th className={th}>Slug</th><th className={th}>Order</th><th className={th}>Resources</th><th className={th}>Visible</th><th className={cn(th, 'text-right')}>Actions</th></tr></thead>
            <tbody className="divide-y">
              {isLoading ? <tr><td className={td} colSpan={7}><Spinner /></td></tr> : rows.map((s) => (
                <tr key={s.id} className={cn('hover:bg-elev/40', !s.is_visible && 'opacity-60')}>
                  <td className={cn(td, 'font-medium')}>{s.name}</td>
                  <td className={td}><span className="inline-flex items-center gap-2"><i className="h-2 w-2 rounded-full" style={{ background: s.category_color }} />{s.category_name}</span></td>
                  <td className={cn(td, 'font-mono text-xs text-muted')}>{s.slug}</td>
                  <td className={td}>{s.display_order}</td>
                  <td className={td}><Link to={`/admin/resources?subcategory_id=${s.id}`} className="text-accent hover:underline">{s.resource_count}</Link></td>
                  <td className={td}><Switch checked={s.is_visible} onChange={() => toggle.mutate(s)} label="Visible" /></td>
                  <td className={cn(td, 'text-right')}>
                    <div className="inline-flex gap-1">
                      <a href={`/category/${catSlug(s.category_id)}/${s.slug}`} target="_blank" rel="noopener" className="rounded-lg p-2 hover:bg-elev" title="View"><ExternalLink className="h-4 w-4" /></a>
                      <button onClick={() => { setErr({}); setForm({ id: s.id, category_id: s.category_id, name: s.name, slug: s.slug, description: s.description || '', is_visible: s.is_visible, display_order: s.display_order }); }} className="rounded-lg p-2 hover:bg-elev" title="Edit"><Pencil className="h-4 w-4" /></button>
                      <button onClick={() => confirm(`Delete “${s.name}”? Resources stay in their category.`) && del.mutate(s)} className="rounded-lg p-2 text-danger hover:bg-danger/10" title="Delete"><Trash2 className="h-4 w-4" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
      <Modal open={!!form} onClose={() => setForm(null)} title={form?.id ? `Edit “${form.name}”` : 'New subcategory'}
        footer={<><button className="btn-ghost" onClick={() => setForm(null)}>Cancel</button><button className="btn-primary" disabled={save.isPending} onClick={() => form && save.mutate(form)}>{save.isPending && <Spinner />}Save</button></>}>
        {form && (
          <div className="space-y-4">
            <Field label="Parent category *" error={err.category_id}><Select value={form.category_id} onChange={(e) => setForm({ ...form, category_id: e.target.value ? Number(e.target.value) : '' })}><option value="">Choose…</option>{cats?.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</Select></Field>
            <Field label="Name *" error={err.name}><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} invalid={!!err.name} /></Field>
            <Field label="Slug" hint="Leave empty to generate from the name."><Input value={form.slug} placeholder={slugifyClient(form.name)} onChange={(e) => setForm({ ...form, slug: e.target.value })} /></Field>
            <Field label="Description"><Textarea rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></Field>
            <div className="grid grid-cols-2 gap-4">
              <Field label="Display order"><Input type="number" min={0} value={form.display_order} onChange={(e) => setForm({ ...form, display_order: Number(e.target.value) })} /></Field>
              <label className="flex items-center gap-3 self-end pb-3 text-sm"><Switch checked={form.is_visible} onChange={(v) => setForm({ ...form, is_visible: v })} label="Visible" /> Visible</label>
            </div>
          </div>
        )}
      </Modal>
    </>
  );
}
