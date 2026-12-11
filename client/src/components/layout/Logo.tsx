import { cn } from '@/lib/utils';

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={cn('h-9 w-9', className)} aria-hidden>
      <defs>
        <radialGradient id="udu-core" cx="35%" cy="30%" r="75%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="45%" style={{ stopColor: 'rgb(var(--c-accent2))' }} />
          <stop offset="100%" style={{ stopColor: 'rgb(var(--c-accent))' }} />
        </radialGradient>
        <linearGradient id="udu-ring" x1="0" x2="1">
          <stop offset="0%" style={{ stopColor: 'rgb(var(--c-accent3))' }} />
          <stop offset="100%" style={{ stopColor: 'rgb(var(--c-accent2))' }} />
        </linearGradient>
      </defs>
      <circle cx="20" cy="20" r="10.5" fill="url(#udu-core)" />
      <ellipse cx="20" cy="20" rx="18" ry="6.5" fill="none" stroke="url(#udu-ring)" strokeWidth="1.8" transform="rotate(-24 20 20)" />
      <circle cx="35.2" cy="13.2" r="2.1" style={{ fill: 'rgb(var(--c-accent))' }} />
    </svg>
  );
}

export function Logo({ name = 'Ultimate Digital Universe', compact }: { name?: string; compact?: boolean }) {
  const [first, ...rest] = name.split(' ');
  return (
    <span className="flex items-center gap-2.5">
      <LogoMark />
      {!compact && (
        <span className="leading-none">
          <span className="block font-display text-[15px] font-semibold tracking-tight">{first} <span className="text-gradient">{rest.join(' ')}</span></span>
          <span className="mt-1 block text-[11px] font-medium text-subtle">Verified software hub</span>
        </span>
      )}
    </span>
  );
}
