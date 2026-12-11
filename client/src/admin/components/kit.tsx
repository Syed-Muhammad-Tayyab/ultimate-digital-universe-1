import { useRef, useState, type ReactNode } from 'react';
import { toast } from 'sonner';
import { ImagePlus, Loader2, Trash2, TrendingDown, TrendingUp } from 'lucide-react';
import { api } from '@/lib/api';
import { cn } from '@/lib/utils';
import { useTheme } from '@/context/theme';
import { Input } from '@/components/ui/primitives';

export function PageHeader({ title, text, actions }: { title: string; text?: string; actions?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div><h1 className="text-2xl font-semibold sm:text-3xl">{title}</h1>{text && <p className="mt-1 text-sm text-muted">{text}</p>}</div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function Panel({ title, action, children, className, pad = true }: { title?: ReactNode; action?: ReactNode; children: ReactNode; className?: string; pad?: boolean }) {
  return (
    <section className={cn('glass rounded-2xl', className)}>
      {title && <div className="flex items-center justify-between gap-3 border-b px-5 py-4"><h2 className="font-semibold">{title}</h2>{action}</div>}
      <div className={pad ? 'p-5' : ''}>{children}</div>
    </section>
  );
}

export function StatCard({ label, value, icon, delta, hint, tone = 'accent' }: { label: string; value: ReactNode; icon: ReactNode; delta?: number | null; hint?: string; tone?: 'accent' | 'ok' | 'warn' | 'danger' | 'cyan' }) {
  const tones = { accent: 'text-accent bg-accent/12', ok: 'text-ok bg-ok/12', warn: 'text-warn bg-warn/12', danger: 'text-danger bg-danger/12', cyan: 'text-accent3 bg-accent3/12' };
  return (
    <div className="glass relative overflow-hidden rounded-2xl p-5">
      <div className="flex items-start justify-between">
        <span className="text-sm text-muted">{label}</span>
        <span className={cn('grid h-9 w-9 place-items-center rounded-xl', tones[tone])}>{icon}</span>
      </div>
      <div className="mt-3 font-display text-3xl font-semibold">{value}</div>
      <div className="mt-2 flex items-center gap-2 text-xs">
        {delta !== undefined && delta !== null && (
          <span className={cn('inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 font-semibold', delta >= 0 ? 'bg-ok/10 text-ok' : 'bg-danger/10 text-danger')}>
            {delta >= 0 ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}{Math.abs(delta)}%
          </span>
        )}
        {hint && <span className="text-subtle">{hint}</span>}
      </div>
    </div>
  );
}

export async function uploadImage(file: File) {
  const fd = new FormData();
  fd.append('file', file);
  const { url } = await api.post<{ url: string }>('admin/upload', fd);
  return url;
}

/** Image field: upload a file (stored locally or in Cloudinary) or paste an https URL. */
export function ImageInput({ value, onChange, label = 'Image', aspect = 'aspect-video' }: { value?: string | null; onChange: (v: string) => void; label?: string; aspect?: string }) {
  const ref = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const pick = async (f?: File) => {
    if (!f) return;
    setBusy(true);
    try { onChange(await uploadImage(f)); toast.success('Image uploaded'); } catch (e) { toast.error((e as Error).message); } finally { setBusy(false); }
  };
  return (
    <div>
      <span className="label">{label}</span>
      <div className="flex gap-3">
        <button type="button" onClick={() => ref.current?.click()} className={cn('group relative grid w-32 shrink-0 place-items-center overflow-hidden rounded-xl border border-dashed bg-bg/50 text-muted hover:border-accent/60', aspect)}>
          {value ? <img src={value} alt="" className="absolute inset-0 h-full w-full object-cover" /> : busy ? <Loader2 className="h-5 w-5 animate-spin" /> : <ImagePlus className="h-5 w-5" />}
          {value && <span className="absolute inset-0 grid place-items-center bg-black/50 text-xs text-white opacity-0 group-hover:opacity-100">{busy ? 'Uploading…' : 'Replace'}</span>}
        </button>
        <div className="flex-1 space-y-2">
          <Input placeholder="https://… or upload" value={value || ''} onChange={(e) => onChange(e.target.value)} />
          <div className="flex gap-2 text-xs text-subtle">
            <span>PNG, JPG, WEBP or GIF · max 3 MB</span>
            {value && <button type="button" onClick={() => onChange('')} className="ml-auto flex items-center gap-1 text-danger"><Trash2 className="h-3 w-3" />Remove</button>}
          </div>
        </div>
      </div>
      <input ref={ref} type="file" accept="image/png,image/jpeg,image/webp,image/gif" className="hidden" onChange={(e) => { pick(e.target.files?.[0]); e.target.value = ''; }} />
    </div>
  );
}

export const th = 'px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-subtle';
export const td = 'px-4 py-3 align-middle';

/**
 * SVG presentation attributes can't read CSS variables, so charts receive concrete colours
 * resolved from the current theme tokens.
 */
export function useChartColors() {
  const { mode, accent } = useTheme();
  const read = (n: string) => {
    if (typeof window === 'undefined') return '#8b5cf6';
    const v = getComputedStyle(document.documentElement).getPropertyValue(n).trim();
    return v ? `rgb(${v.split(/\s+/).join(',')})` : '#8b5cf6';
  };
  void mode; void accent; // re-read token colours when the theme changes
  return {
    accent: read('--c-accent'), accent2: read('--c-accent2'), accent3: read('--c-accent3'),
    ok: read('--c-ok'), warn: read('--c-warn'), danger: read('--c-danger'),
    grid: mode === 'dark' ? 'rgba(255,255,255,.08)' : 'rgba(20,16,40,.08)',
    tick: read('--c-subtle'),
    tooltip: {
      contentStyle: { background: read('--c-surface'), color: read('--c-fg'), border: `1px solid ${mode === 'dark' ? 'rgba(255,255,255,.12)' : 'rgba(20,16,40,.1)'}`, borderRadius: 12, fontSize: 12 },
      labelStyle: { color: read('--c-muted') },
    },
  };
}
