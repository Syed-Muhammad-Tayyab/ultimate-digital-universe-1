import { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Plus, Save, Trash2 } from 'lucide-react';
import { api } from '@/lib/api';
import type { Settings as S } from '@/lib/types';
import { cn } from '@/lib/utils';
import { useAuth } from '@/context/auth';
import { Field, Input, Spinner, Switch, Textarea } from '@/components/ui/primitives';
import { ACCENTS, MODES, swatch } from '@/context/theme';
import { ImageInput, PageHeader, Panel } from '../components/kit';

const TABS = ['site', 'seo', 'home', 'theme', 'gameStores'] as const;
const LABEL = { site: 'Website', seo: 'SEO', home: 'Homepage', theme: 'Theme', gameStores: 'Game stores' };
const SECTIONS: [string, string][] = [['featured', 'Featured software'], ['trending', 'Trending tools'], ['games', 'Popular games'], ['ai', 'AI tools showcase'], ['recent', 'Recently added'], ['downloads', 'Most popular downloads'], ['categories', 'Category grid'], ['editorsChoice', 'Editor’s choice'], ['openSource', 'Open source spotlight'], ['collections', 'Featured collections'], ['why', 'Why choose us'], ['stats', 'Statistics'], ['newsletter', 'Newsletter']];

export default function AdminSettings() {
  const { isAdmin } = useAuth();
  const qc = useQueryClient();
  const [tab, setTab] = useState<(typeof TABS)[number]>('site');
  const { data } = useQuery({ queryKey: ['admin', 'settings'], queryFn: () => api.get<S>('admin/settings') });
  const [s, setS] = useState<S | null>(null);
  useEffect(() => { if (data) setS(structuredClone(data)); }, [data]);
  const save = useMutation({
    mutationFn: () => api.put<S>(`admin/settings/${tab}`, s![tab] as unknown as Record<string, unknown>),
    onSuccess: (d) => { toast.success(`${LABEL[tab]} settings saved`); qc.setQueryData(['settings'], d); qc.invalidateQueries({ queryKey: ['admin', 'settings'] }); },
    onError: (e: Error) => toast.error(e.message),
  });
  if (!s) return <Spinner className="h-6 w-6" />;
  const up = <K extends keyof S>(k: K, patch: Partial<S[K]>) => setS({ ...s, [k]: { ...s[k], ...patch } });

  return (
    <>
      <PageHeader title="Settings" text={isAdmin ? 'Changes apply to the live website immediately after saving.' : 'Read-only — only admins can change site settings.'}
        actions={isAdmin && <button className="btn-primary" onClick={() => save.mutate()} disabled={save.isPending}>{save.isPending ? <Spinner /> : <Save className="h-4 w-4" />}Save {LABEL[tab]}</button>} />
      <div className="mb-6 flex w-fit flex-wrap gap-1 rounded-xl border p-1">
        {TABS.map((t) => <button key={t} onClick={() => setTab(t)} className={cn('rounded-lg px-4 py-2 text-sm font-medium', tab === t ? 'bg-accent text-on-accent' : 'text-muted hover:text-fg')}>{LABEL[t]}</button>)}
      </div>
      <fieldset disabled={!isAdmin} className="max-w-4xl">
        {tab === 'site' && (
          <Panel title="Website identity">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Site name"><Input value={s.site.name} onChange={(e) => up('site', { name: e.target.value })} /></Field>
              <Field label="Short name"><Input value={s.site.shortName} onChange={(e) => up('site', { shortName: e.target.value })} /></Field>
              <Field label="Tagline" className="sm:col-span-2"><Input value={s.site.tagline} onChange={(e) => up('site', { tagline: e.target.value })} /></Field>
              <Field label="Description" className="sm:col-span-2"><Textarea rows={3} value={s.site.description} onChange={(e) => up('site', { description: e.target.value })} /></Field>
              <Field label="Contact email"><Input type="email" value={s.site.contactEmail} onChange={(e) => up('site', { contactEmail: e.target.value })} /></Field>
              <Field label="Developer credit"><Input value={s.site.developer} onChange={(e) => up('site', { developer: e.target.value })} /></Field>
              <div className="sm:col-span-2 border-t pt-4 text-xs font-semibold uppercase tracking-wider text-subtle">Social links</div>
              {(['github', 'linkedin', 'instagram', 'x', 'youtube'] as const).map((k) => (
                <Field key={k} label={k === 'x' ? 'X (Twitter)' : k[0].toUpperCase() + k.slice(1)}><Input type="url" placeholder="https://" value={s.site.socials[k]} onChange={(e) => up('site', { socials: { ...s.site.socials, [k]: e.target.value } })} /></Field>
              ))}
            </div>
          </Panel>
        )}
        {tab === 'seo' && (
          <Panel title="Search engine optimisation">
            <div className="grid gap-4">
              <Field label="Default page title"><Input value={s.seo.defaultTitle} onChange={(e) => up('seo', { defaultTitle: e.target.value })} /></Field>
              <Field label="Title template" hint="%s is replaced with the page name, e.g. “Kali Linux · Ultimate Digital Universe”."><Input value={s.seo.titleTemplate} onChange={(e) => up('seo', { titleTemplate: e.target.value })} /></Field>
              <Field label="Meta description" hint={`${s.seo.description.length}/160 recommended`}><Textarea rows={3} value={s.seo.description} onChange={(e) => up('seo', { description: e.target.value })} /></Field>
              <Field label="Keywords"><Input value={s.seo.keywords} onChange={(e) => up('seo', { keywords: e.target.value })} /></Field>
              <ImageInput label="Default social share image (Open Graph)" value={s.seo.ogImage} onChange={(v) => up('seo', { ogImage: v })} />
              <p className="text-xs text-subtle">A sitemap is generated automatically at <a className="text-accent" href="/sitemap.xml" target="_blank">/sitemap.xml</a>, and per-page meta tags are rendered server-side for resource and category pages.</p>
            </div>
          </Panel>
        )}
        {tab === 'home' && (
          <div className="space-y-6">
            <Panel title="Hero">
              <div className="grid gap-4">
                <Field label="Badge text"><Input value={s.home.heroBadge} onChange={(e) => up('home', { heroBadge: e.target.value })} /></Field>
                <Field label="Headline" hint="Sentences split on “. ” — the last one is highlighted with the gradient."><Input value={s.home.heroTitle} onChange={(e) => up('home', { heroTitle: e.target.value })} /></Field>
                <Field label="Supporting text"><Textarea rows={3} value={s.home.heroSubtitle} onChange={(e) => up('home', { heroSubtitle: e.target.value })} /></Field>
                <ImageInput label="Fallback hero image (used for social previews)" value={s.home.heroImage} onChange={(v) => up('home', { heroImage: v })} />
              </div>
            </Panel>
            <Panel title="Homepage sections">
              <div className="grid gap-3 sm:grid-cols-2">
                {SECTIONS.map(([k, label]) => (
                  <label key={k} className="flex items-center justify-between rounded-xl border px-4 py-3 text-sm">{label}
                    <Switch checked={s.home.sections[k] !== false} onChange={(v) => up('home', { sections: { ...s.home.sections, [k]: v } })} label={label} /></label>
                ))}
              </div>
            </Panel>
          </div>
        )}
        {tab === 'theme' && (
          <Panel title="Theme configuration">
            <div className="grid gap-6">
              <div>
                <span className="label">Default mode for new visitors</span>
                <div className="grid gap-3 sm:grid-cols-2">
                  {MODES.map((m) => (
                    <button type="button" key={m.id} onClick={() => up('theme', { ...s.theme, defaultMode: m.id })}
                      className={cn('flex items-center gap-3 rounded-xl border p-3 text-left text-sm', s.theme.defaultMode === m.id && 'border-accent bg-accent/10')}>
                      <span className="h-10 w-14 shrink-0 rounded-lg border" style={{ background: m.id === 'light' ? '#ffffff' : '#111118' }} />
                      <span><span className="block font-semibold">{m.label}</span><span className="text-xs text-subtle">Visitors can switch from the header “Theme” button.</span></span>
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <span className="label">Default colour</span>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-6">
                  {ACCENTS.map((a) => (
                    <button type="button" key={a.id} onClick={() => up('theme', { ...s.theme, defaultAccent: a.id })}
                      className={cn('flex items-center gap-2 rounded-xl border p-2 text-left text-sm', s.theme.defaultAccent === a.id && 'border-accent bg-accent/10 font-semibold')}>
                      <span className="h-7 w-7 shrink-0 rounded-full" style={{ background: swatch(a, s.theme.defaultMode) }} />{a.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </Panel>
        )}
        {tab === 'gameStores' && (
          <Panel title="Game Setups — stores">
            <p className="mb-4 text-sm text-muted">Each store opens its own search for the game. Use <code className="font-mono">{'{q}'}</code> where the game name goes. <b>Official</b> = first-party storefronts; <b>Third-party</b> = authorised resellers only.</p>
            <div className="grid gap-3">
              {s.gameStores.stores.map((st, i) => {
                const set = (patch: Partial<typeof st>) => up('gameStores', { stores: s.gameStores.stores.map((x, j) => (j === i ? { ...x, ...patch } : x)) });
                return (
                  <div key={i} className="grid gap-2 rounded-xl border p-3 sm:grid-cols-12 sm:items-center">
                    <Input className="sm:col-span-2" aria-label="Store id" placeholder="id" value={st.id} onChange={(e) => set({ id: e.target.value.toLowerCase() })} />
                    <Input className="sm:col-span-3" aria-label="Store name" placeholder="Name" value={st.name} onChange={(e) => set({ name: e.target.value })} />
                    <select className="input sm:col-span-2" aria-label="Store type" value={st.type} onChange={(e) => set({ type: e.target.value as 'official' | 'reseller' })}>
                      <option value="official">Official</option><option value="reseller">Third-party</option>
                    </select>
                    <Input className="font-mono text-xs sm:col-span-4" aria-label="Search URL" placeholder="https://store.example.com/search?q={q}" value={st.url || ''} onChange={(e) => set({ url: e.target.value })} />
                    <button type="button" className="btn-danger h-10 sm:col-span-1" aria-label={`Remove ${st.name}`}
                      onClick={() => up('gameStores', { stores: s.gameStores.stores.filter((_, j) => j !== i) })}><Trash2 className="h-4 w-4" /></button>
                  </div>
                );
              })}
              <button type="button" className="btn-ghost w-fit" onClick={() => up('gameStores', { stores: [...s.gameStores.stores, { id: '', name: '', type: 'reseller', url: 'https://' }] })}>
                <Plus className="h-4 w-4" />Add store
              </button>
            </div>
          </Panel>
        )}
      </fieldset>
    </>
  );
}
