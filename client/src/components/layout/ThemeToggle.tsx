import { useEffect, useRef, useState } from 'react';
import { Check, Moon, Palette, Sun } from 'lucide-react';
import { ACCENTS, MODES, swatch, useTheme } from '@/context/theme';
import { cn } from '@/lib/utils';

/** The picker itself: Light / Dark, then 12 gradient colours. Used in the header popover, mobile menu, profile and admin. */
export function ThemePanel({ className, onPick }: { className?: string; onPick?: () => void }) {
  const { mode, accent, setMode, setAccent } = useTheme();
  return (
    <div className={cn('flex flex-col gap-4', className)}>
      <div>
        <div className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-subtle">Mode</div>
        <div className="grid grid-cols-2 gap-1 rounded-2xl bg-elev p-1" role="radiogroup" aria-label="Light or dark mode">
          {MODES.map((m) => (
            <button key={m.id} type="button" role="radio" aria-checked={mode === m.id} onClick={() => setMode(m.id)}
              className={cn('flex h-9 items-center justify-center gap-2 rounded-xl text-sm font-semibold transition',
                mode === m.id ? 'bg-surface text-fg shadow-sm' : 'text-muted hover:text-fg')}>
              {m.id === 'light' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}{m.label}
            </button>
          ))}
        </div>
      </div>
      <div>
        <div className="mb-2 flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-subtle">
          <span>Colour</span><span className="normal-case tracking-normal text-muted">{ACCENTS.find((a) => a.id === accent)?.label}</span>
        </div>
        <div className="grid grid-cols-6 gap-2" role="radiogroup" aria-label="Accent colour">
          {ACCENTS.map((a) => (
            <button key={a.id} type="button" role="radio" aria-checked={accent === a.id} title={a.label} aria-label={a.label}
              onClick={() => { setAccent(a.id); onPick?.(); }}
              className={cn('relative grid aspect-square place-items-center rounded-full transition hover:scale-110',
                accent === a.id && 'ring-2 ring-fg/80 ring-offset-2 ring-offset-surface')}
              style={{ background: swatch(a, mode) }}>
              {accent === a.id && <Check className="h-3.5 w-3.5 text-white drop-shadow" />}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

/** Header button "Theme" that opens the picker in a popover. */
export function ThemeToggle({ className }: { className?: string }) {
  const { mode, accent } = useTheme();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent | KeyboardEvent) => {
      if (e instanceof KeyboardEvent ? e.key === 'Escape' : !ref.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', close); document.addEventListener('keydown', close);
    return () => { document.removeEventListener('mousedown', close); document.removeEventListener('keydown', close); };
  }, [open]);
  const a = ACCENTS.find((x) => x.id === accent) || ACCENTS[0];
  return (
    <div ref={ref} className={cn('relative', className)}>
      <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} aria-haspopup="dialog"
        className="flex h-10 items-center gap-2 rounded-full border bg-surface/70 pl-1.5 pr-3.5 text-sm font-semibold transition hover:bg-elev">
        <span className="grid h-7 w-7 place-items-center rounded-full" style={{ background: swatch(a, mode) }}>
          <Palette className="h-3.5 w-3.5 text-white" />
        </span>
        Theme
      </button>
      {open && (
        <div role="dialog" aria-label="Choose theme" className="absolute right-0 top-12 z-50 w-72 rounded-2xl border bg-surface p-4 shadow-lift">
          <ThemePanel />
        </div>
      )}
    </div>
  );
}
