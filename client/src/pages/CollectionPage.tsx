import { useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Globe2, Lock, Pencil, Share2, Trash2, X } from 'lucide-react';
import { api } from '@/lib/api';
import type { Collection } from '@/lib/types';
import { Seo } from '@/components/ui/Seo';
import { EmptyState, Field, Input, Modal, Switch } from '@/components/ui/primitives';
import { ResourceCard, ResourceGridSkeleton } from '@/components/resource/ResourceCard';
import NotFound from './NotFound';

export default function CollectionPage() {
  const { id } = useParams();
  const [sp] = useSearchParams();
  const own = sp.get('own') === '1';
  const qc = useQueryClient();
  const nav = useNavigate();
  const [edit, setEdit] = useState(false);
  const { data: c, isLoading, isError } = useQuery({
    queryKey: ['collection', id, own],
    queryFn: () => api.get<Collection>(own ? `me/collections/${id}` : `me/collections/public/${id}`),
    retry: false,
  });
  const [form, setForm] = useState({ name: '', description: '', is_public: false });
  const save = useMutation({
    mutationFn: () => api.put(`me/collections/${id}`, form),
    onSuccess: () => { toast.success('Collection updated'); setEdit(false); qc.invalidateQueries({ queryKey: ['collection', id] }); qc.invalidateQueries({ queryKey: ['collections'] }); },
    onError: (e: Error) => toast.error(e.message),
  });
  const remove = useMutation({
    mutationFn: () => api.del(`me/collections/${id}`),
    onSuccess: () => { toast.success('Collection deleted'); qc.invalidateQueries({ queryKey: ['collections'] }); nav('/collections?tab=mine'); },
  });
  const removeItem = useMutation({
    mutationFn: (rid: number) => api.del(`me/collections/${id}/items/${rid}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['collection', id] }),
  });

  if (isError) return <NotFound />;
  const share = async () => {
    const url = `${window.location.origin}/collections/${id}`;
    if (!c?.is_public) { toast.error('Make the collection public before sharing it'); return; }
    await navigator.clipboard.writeText(url).catch(() => {});
    toast.success('Public link copied');
  };

  return (
    <>
      <Seo title={c?.name} description={c?.description || undefined} image={c?.cover_url} noindex={own} />
      <section className="relative isolate overflow-hidden border-b">
        {c?.cover_url && <img src={c.cover_url} alt="" className="absolute inset-0 -z-20 h-full w-full object-cover opacity-25" />}
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-bg/40 to-bg" />
        <div className="container py-16">
          <Link to={own ? '/collections?tab=mine' : '/collections'} className="text-sm text-muted hover:text-fg">← Collections</Link>
          {isLoading ? <div className="skeleton mt-6 h-16 w-1/2" /> : c && (
            <div className="mt-6 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
              <div>
                <span className="flex w-fit items-center gap-1.5 rounded-full border bg-bg/60 px-2.5 py-1 text-xs text-muted">{c.is_public ? <><Globe2 className="h-3 w-3" />Public</> : <><Lock className="h-3 w-3" />Private</>}</span>
                <h1 className="mt-4 text-4xl font-semibold sm:text-5xl">{c.name}</h1>
                {c.description && <p className="mt-3 max-w-2xl text-lg text-muted">{c.description}</p>}
                <p className="mt-3 text-sm text-subtle">{c.items?.length ?? 0} resources{c.owner_name ? ` · curated by ${c.owner_name}` : ''}</p>
              </div>
              <div className="flex gap-2">
                <button onClick={share} className="btn-ghost"><Share2 className="h-4 w-4" /> Share</button>
                {own && <button onClick={() => { setForm({ name: c.name, description: c.description || '', is_public: c.is_public }); setEdit(true); }} className="btn-ghost"><Pencil className="h-4 w-4" /> Edit</button>}
                {own && <button onClick={() => confirm('Delete this collection?') && remove.mutate()} className="btn-danger"><Trash2 className="h-4 w-4" /></button>}
              </div>
            </div>
          )}
        </div>
      </section>
      <div className="container py-10">
        {isLoading ? <ResourceGridSkeleton count={4} /> : !c?.items?.length ? (
          <EmptyState title="This collection is empty" text="Add resources from any resource page." action={<Link to="/explore" className="btn-primary">Explore</Link>} />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {c.items.map((r) => (
              <div key={r.id} className="relative">
                <ResourceCard r={r} />
                {own && <button onClick={() => removeItem.mutate(r.id)} className="absolute -right-2 -top-2 z-20 grid h-7 w-7 place-items-center rounded-full border bg-surface text-muted shadow hover:text-danger" aria-label={`Remove ${r.name}`}><X className="h-3.5 w-3.5" /></button>}
              </div>
            ))}
          </div>
        )}
      </div>
      <Modal open={edit} onClose={() => setEdit(false)} title="Edit collection"
        footer={<><button className="btn-ghost" onClick={() => setEdit(false)}>Cancel</button><button className="btn-primary" onClick={() => save.mutate()} disabled={save.isPending}>Save</button></>}>
        <div className="space-y-4">
          <Field label="Name"><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Field>
          <Field label="Description"><Input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></Field>
          <label className="flex items-center gap-3 text-sm"><Switch checked={form.is_public} onChange={(v) => setForm({ ...form, is_public: v })} label="Public" /> Public — anyone with the link can view it</label>
        </div>
      </Modal>
    </>
  );
}
