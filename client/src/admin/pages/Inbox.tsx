import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Check, ExternalLink, Flag, Mail, Send, X } from 'lucide-react';
import { api } from '@/lib/api';
import { cn, timeAgo } from '@/lib/utils';
import { useCategories } from '@/hooks/useCategories';
import { EmptyState, Field, Modal, Select, Spinner, Switch } from '@/components/ui/primitives';
import { PageHeader, Panel } from '../components/kit';

interface Report { id: number; resource_name: string; resource_slug: string; website_url: string; reason: string; details: string | null; email: string | null; user_name: string | null; status: string; created_at: string }
interface Submission { id: number; name: string; website_url: string; download_url: string | null; category_id: number | null; category_name: string | null; pricing: string | null; platforms: string[]; description: string; email: string | null; user_name: string | null; status: string; admin_note: string | null; created_at: string; resource_id: number | null }
interface Message { id: number; name: string; email: string; subject: string; message: string; status: string; created_at: string }

const REASON: Record<string, string> = { 'broken-link': 'Broken link', 'wrong-info': 'Wrong info', malware: 'Unsafe link', other: 'Other' };

export default function Inbox() {
  const [sp, setSp] = useSearchParams();
  const tab = (sp.get('tab') || 'reports') as 'reports' | 'submissions' | 'messages';
  const [status, setStatus] = useState<Record<string, string>>({ reports: 'open', submissions: 'pending', messages: '' });
  const qc = useQueryClient();
  const { data: cats } = useCategories(true);
  const refresh = () => qc.invalidateQueries({ queryKey: ['admin'] });

  const reports = useQuery({ queryKey: ['admin', 'reports', status.reports], queryFn: () => api.get<Report[]>(`admin/reports?status=${status.reports}`), enabled: tab === 'reports' });
  const subs = useQuery({ queryKey: ['admin', 'submissions', status.submissions], queryFn: () => api.get<Submission[]>(`admin/submissions?status=${status.submissions}`), enabled: tab === 'submissions' });
  const msgs = useQuery({ queryKey: ['admin', 'messages', status.messages], queryFn: () => api.get<Message[]>(`admin/messages${status.messages ? `?status=${status.messages}` : ''}`), enabled: tab === 'messages' });

  const setReport = useMutation({ mutationFn: ({ id, s }: { id: number; s: string }) => api.patch(`admin/reports/${id}`, { status: s }), onSuccess: () => { toast.success('Report updated'); refresh(); } });
  const setMsg = useMutation({ mutationFn: ({ id, s }: { id: number; s: string }) => api.patch(`admin/messages/${id}`, { status: s }), onSuccess: refresh });
  const reject = useMutation({ mutationFn: (id: number) => api.post(`admin/submissions/${id}/reject`, { note: prompt('Optional note for the record:') || undefined }), onSuccess: () => { toast.success('Submission rejected'); refresh(); } });
  const [approving, setApproving] = useState<Submission | null>(null);
  const [ap, setAp] = useState({ category_id: '' as number | '', subcategory_id: '' as number | '', publish: false });
  const approve = useMutation({
    mutationFn: () => api.post<{ resource: { id: number } }>(`admin/submissions/${approving!.id}/approve`, { ...ap, subcategory_id: ap.subcategory_id || null }),
    onSuccess: (r) => { toast.success(`Approved — resource #${r.resource.id} created${ap.publish ? ' and published' : ' as a draft'}`); setApproving(null); refresh(); },
    onError: (e: Error) => toast.error(e.message),
  });

  const Tabs = (
    <div className="mb-6 flex w-fit gap-1 rounded-xl border p-1">
      {([['reports', 'Reports', Flag], ['submissions', 'Submissions', Send], ['messages', 'Messages', Mail]] as const).map(([k, l, I]) => (
        <button key={k} onClick={() => setSp({ tab: k })} className={cn('flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium', tab === k ? 'bg-accent text-on-accent' : 'text-muted')}><I className="h-4 w-4" />{l}</button>
      ))}
    </div>
  );
  const StatusFilter = ({ opts }: { opts: string[] }) => (
    <Select className="h-9 w-40 capitalize" value={status[tab]} onChange={(e) => setStatus({ ...status, [tab]: e.target.value })}>
      {opts.map((o) => <option key={o} value={o}>{o || 'All'}</option>)}
    </Select>
  );

  return (
    <>
      <PageHeader title="Inbox" text="Broken-link reports, community submissions and contact messages." />
      {Tabs}
      {tab === 'reports' && (
        <Panel title="Link & content reports" action={<StatusFilter opts={['open', 'resolved', 'dismissed']} />} pad={false}>
          {reports.isLoading ? <div className="p-5"><Spinner /></div> : !reports.data?.length ? <div className="p-5"><EmptyState title="Nothing to review" text="No reports with this status." /></div> : (
            <ul className="divide-y">{reports.data.map((r) => (
              <li key={r.id} className="flex flex-col gap-3 p-5 sm:flex-row sm:items-start">
                <div className="flex-1">
                  <div className="flex flex-wrap items-center gap-2"><span className="rounded-full bg-danger/10 px-2 py-0.5 text-[11px] font-semibold text-danger">{REASON[r.reason]}</span><Link to={`/resource/${r.resource_slug}`} target="_blank" className="font-semibold hover:text-accent">{r.resource_name}</Link><span className="text-xs text-subtle">{timeAgo(r.created_at)} · {r.user_name || r.email || 'anonymous'}</span></div>
                  {r.details && <p className="mt-2 text-sm text-muted">{r.details}</p>}
                  <a href={r.website_url} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex items-center gap-1 text-xs text-accent">{r.website_url}<ExternalLink className="h-3 w-3" /></a>
                </div>
                {r.status === 'open' && <div className="flex gap-2"><button className="btn-soft h-9" onClick={() => setReport.mutate({ id: r.id, s: 'resolved' })}><Check className="h-4 w-4" />Resolved</button><button className="btn-ghost h-9" onClick={() => setReport.mutate({ id: r.id, s: 'dismissed' })}>Dismiss</button></div>}
              </li>
            ))}</ul>
          )}
        </Panel>
      )}
      {tab === 'submissions' && (
        <Panel title="Resource submissions" action={<StatusFilter opts={['pending', 'approved', 'rejected']} />} pad={false}>
          {subs.isLoading ? <div className="p-5"><Spinner /></div> : !subs.data?.length ? <div className="p-5"><EmptyState title="No submissions here" /></div> : (
            <ul className="divide-y">{subs.data.map((s) => (
              <li key={s.id} className="flex flex-col gap-3 p-5 lg:flex-row lg:items-start">
                <div className="flex-1">
                  <div className="flex flex-wrap items-center gap-2"><span className="font-semibold">{s.name}</span>{s.category_name && <span className="chip h-6">{s.category_name}</span>}{s.pricing && <span className="chip h-6">{s.pricing}</span>}<span className="text-xs text-subtle">{timeAgo(s.created_at)} · {s.user_name || s.email || 'anonymous'}</span></div>
                  <p className="mt-2 text-sm text-muted">{s.description}</p>
                  <div className="mt-2 flex flex-wrap gap-4 text-xs"><a href={s.website_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-accent">{s.website_url}<ExternalLink className="h-3 w-3" /></a>{s.download_url && <a href={s.download_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-accent">Download: {s.download_url}</a>}</div>
                  {s.resource_id && <Link to={`/admin/resources/${s.resource_id}`} className="mt-2 inline-block text-xs font-semibold text-ok">→ Open created resource</Link>}
                  {s.admin_note && <p className="mt-2 text-xs text-subtle">Note: {s.admin_note}</p>}
                </div>
                {s.status === 'pending' && <div className="flex gap-2"><button className="btn-primary h-9" onClick={() => { setApproving(s); setAp({ category_id: s.category_id || '', subcategory_id: '', publish: false }); }}><Check className="h-4 w-4" />Approve</button><button className="btn-danger h-9" onClick={() => reject.mutate(s.id)}><X className="h-4 w-4" />Reject</button></div>}
              </li>
            ))}</ul>
          )}
        </Panel>
      )}
      {tab === 'messages' && (
        <Panel title="Contact messages" action={<StatusFilter opts={['', 'new', 'read', 'archived']} />} pad={false}>
          {msgs.isLoading ? <div className="p-5"><Spinner /></div> : !msgs.data?.length ? <div className="p-5"><EmptyState title="Inbox zero" /></div> : (
            <ul className="divide-y">{msgs.data.map((m) => (
              <li key={m.id} className={cn('p-5', m.status === 'new' && 'bg-accent/5')}>
                <div className="flex flex-wrap items-center gap-2">{m.status === 'new' && <i className="h-2 w-2 rounded-full bg-accent" />}<span className="font-semibold">{m.subject}</span><span className="text-xs text-subtle">from {m.name} &lt;{m.email}&gt; · {timeAgo(m.created_at)}</span>
                  <div className="ml-auto flex gap-2">
                    <a href={`mailto:${m.email}?subject=${encodeURIComponent(`Re: ${m.subject}`)}`} className="btn-ghost h-8 px-3 text-xs" onClick={() => setMsg.mutate({ id: m.id, s: 'read' })}>Reply</a>
                    {m.status !== 'archived' && <button className="btn-ghost h-8 px-3 text-xs" onClick={() => setMsg.mutate({ id: m.id, s: m.status === 'new' ? 'read' : 'archived' })}>{m.status === 'new' ? 'Mark read' : 'Archive'}</button>}
                  </div></div>
                <p className="mt-2 whitespace-pre-line text-sm text-muted">{m.message}</p>
              </li>
            ))}</ul>
          )}
        </Panel>
      )}
      <Modal open={!!approving} onClose={() => setApproving(null)} title={`Approve “${approving?.name}”`}
        footer={<><button className="btn-ghost" onClick={() => setApproving(null)}>Cancel</button><button className="btn-primary" disabled={!ap.category_id || approve.isPending} onClick={() => approve.mutate()}>{approve.isPending && <Spinner />}Create resource</button></>}>
        <div className="space-y-4">
          <p className="text-sm text-muted">Verify that the website is the publisher’s official domain before approving. You can edit every detail afterwards.</p>
          <Field label="Category *"><Select value={ap.category_id} onChange={(e) => setAp({ ...ap, category_id: e.target.value ? Number(e.target.value) : '', subcategory_id: '' })}><option value="">Choose…</option>{cats?.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</Select></Field>
          <Field label="Subcategory"><Select value={ap.subcategory_id} onChange={(e) => setAp({ ...ap, subcategory_id: e.target.value ? Number(e.target.value) : '' })}><option value="">None</option>{cats?.find((c) => c.id === ap.category_id)?.subcategories.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</Select></Field>
          <label className="flex items-center gap-3 text-sm"><Switch checked={ap.publish} onChange={(v) => setAp({ ...ap, publish: v })} label="Publish" /> Publish immediately (otherwise saved as draft)</label>
        </div>
      </Modal>
    </>
  );
}
