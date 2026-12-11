import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Check, Plus } from 'lucide-react';
import { api, ApiError } from '@/lib/api';
import type { Collection, Resource } from '@/lib/types';
import { useAuth } from '@/context/auth';
import { Field, Input, Modal, Select, Spinner, Switch, Textarea } from '@/components/ui/primitives';
import { cn } from '@/lib/utils';

export function ReportDialog({ r, open, onClose }: { r: Pick<Resource, 'id' | 'name'>; open: boolean; onClose: () => void }) {
  const { user } = useAuth();
  const [reason, setReason] = useState('broken-link');
  const [details, setDetails] = useState('');
  const [email, setEmail] = useState('');
  const m = useMutation({
    mutationFn: () => api.post('community/reports', { resource_id: r.id, reason, details, email: user ? undefined : email || undefined }),
    onSuccess: () => { toast.success('Thanks! Our team will review this listing.'); onClose(); setDetails(''); },
    onError: (e: Error) => toast.error(e.message),
  });
  return (
    <Modal open={open} onClose={onClose} title={`Report “${r.name}”`}
      footer={<><button className="btn-ghost" onClick={onClose}>Cancel</button><button className="btn-primary" disabled={m.isPending} onClick={() => m.mutate()}>{m.isPending && <Spinner />}Send report</button></>}>
      <div className="space-y-4">
        <Field label="What's wrong?">
          <Select value={reason} onChange={(e) => setReason(e.target.value)}>
            <option value="broken-link">A link is broken or redirects somewhere else</option>
            <option value="wrong-info">Information is outdated or incorrect</option>
            <option value="malware">The link looks unsafe or malicious</option>
            <option value="other">Something else</option>
          </Select>
        </Field>
        <Field label="Details (optional)"><Textarea rows={4} maxLength={1000} value={details} onChange={(e) => setDetails(e.target.value)} placeholder="Which link? What did you expect?" /></Field>
        {!user && <Field label="Your email (optional)" hint="Only used if we need to follow up."><Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} /></Field>}
      </div>
    </Modal>
  );
}

export function AddToCollectionDialog({ r, open, onClose }: { r: Pick<Resource, 'id' | 'name'>; open: boolean; onClose: () => void }) {
  const { user } = useAuth();
  const qc = useQueryClient();
  const { data: cols, isLoading } = useQuery({ queryKey: ['collections', 'mine'], queryFn: () => api.get<Collection[]>('me/collections'), enabled: !!user && open });
  const [name, setName] = useState('');
  const [desc, setDesc] = useState('');
  const [pub, setPub] = useState(false);
  const [err, setErr] = useState<Record<string, string>>({});

  const toggle = useMutation({
    mutationFn: async (c: Collection) => {
      const has = c.resource_ids?.includes(r.id);
      if (has) await api.del(`me/collections/${c.id}/items/${r.id}`); else await api.post(`me/collections/${c.id}/items`, { resource_id: r.id });
      return !has;
    },
    onSuccess: (added, c) => { toast.success(added ? `Added to “${c.name}”` : `Removed from “${c.name}”`); qc.invalidateQueries({ queryKey: ['collections'] }); },
    onError: (e: Error) => toast.error(e.message),
  });
  const create = useMutation({
    mutationFn: async () => {
      const c = await api.post<Collection>('me/collections', { name, description: desc, is_public: pub });
      await api.post(`me/collections/${c.id}/items`, { resource_id: r.id });
      return c;
    },
    onSuccess: (c) => { toast.success(`Created “${c.name}”`); setName(''); setDesc(''); setErr({}); qc.invalidateQueries({ queryKey: ['collections'] }); },
    onError: (e: Error) => { if (e instanceof ApiError && e.fields) setErr(e.fields); toast.error(e.message); },
  });

  return (
    <Modal open={open} onClose={onClose} title="Save to collection">
      {!user ? (
        <div className="text-center text-sm text-muted">
          <p>Collections let you group resources into shareable lists.</p>
          <Link to="/login" className="btn-primary mt-5">Sign in to create collections</Link>
        </div>
      ) : (
        <div className="space-y-5">
          {isLoading ? <Spinner /> : cols?.length ? (
            <ul className="space-y-2">
              {cols.map((c) => {
                const has = c.resource_ids?.includes(r.id);
                return (
                  <li key={c.id}>
                    <button onClick={() => toggle.mutate(c)} className={cn('flex w-full items-center justify-between rounded-xl border px-4 py-3 text-left transition hover:bg-elev', has && 'border-accent/50 bg-accent/10')}>
                      <span><span className="font-medium">{c.name}</span><span className="ml-2 text-xs text-subtle">{c.item_count} items · {c.is_public ? 'Public' : 'Private'}</span></span>
                      {has ? <Check className="h-4 w-4 text-accent" /> : <Plus className="h-4 w-4 text-muted" />}
                    </button>
                  </li>
                );
              })}
            </ul>
          ) : <p className="text-sm text-muted">You don't have any collections yet.</p>}
          <form className="space-y-3 rounded-2xl border p-4" onSubmit={(e) => { e.preventDefault(); create.mutate(); }}>
            <div className="text-sm font-semibold">New collection</div>
            <Input placeholder="e.g. My pentest toolkit" value={name} onChange={(e) => setName(e.target.value)} invalid={!!err.name} />
            {err.name && <p className="text-xs text-danger">{err.name}</p>}
            <Input placeholder="Short description (optional)" value={desc} onChange={(e) => setDesc(e.target.value)} />
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-sm text-muted"><Switch checked={pub} onChange={setPub} label="Public" /> Public & shareable</span>
              <button className="btn-primary h-9" disabled={create.isPending || name.trim().length < 2}>{create.isPending && <Spinner />}Create & add</button>
            </div>
          </form>
        </div>
      )}
    </Modal>
  );
}
