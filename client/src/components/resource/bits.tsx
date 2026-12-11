import { useState } from 'react';
import { Apple, Globe, Heart, Monitor, Smartphone, Terminal, TabletSmartphone } from 'lucide-react';
import type { Platform, Pricing, Resource } from '@/lib/types';
import { cn, faviconFor, PLATFORM_META, PRICING_META } from '@/lib/utils';
import { useLibrary } from '@/context/library';

const PLATFORM_ICON: Record<Platform, typeof Monitor> = {
  windows: Monitor, macos: Apple, linux: Terminal, android: Smartphone, ios: TabletSmartphone, web: Globe,
};

export function PlatformIcons({ platforms, className }: { platforms: Platform[]; className?: string }) {
  return (
    <div className={cn('flex items-center gap-1.5 text-subtle', className)}>
      {platforms.map((p) => {
        const I = PLATFORM_ICON[p];
        return <I key={p} className="h-3.5 w-3.5" aria-label={PLATFORM_META[p].label}><title>{PLATFORM_META[p].label}</title></I>;
      })}
    </div>
  );
}

export function PricingBadge({ pricing, className }: { pricing: Pricing; className?: string }) {
  const m = PRICING_META[pricing];
  return <span className={cn('inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-semibold', m.cls, className)}>{m.label}</span>;
}

/** Shows the uploaded logo, else the official site's favicon, else a gradient monogram. */
/** Logo tile: official brand logo (bundled SVG) tinted with the brand's own colour; falls back to the site favicon, then a monogram. */
export function ResourceLogo({ r, size = 48, className }: { r: Pick<Resource, 'name' | 'website_url' | 'logo_url'> & { brand_color?: string | null; category_color?: string }; size?: number; className?: string }) {
  const [failed, setFailed] = useState(false);
  const src = r.logo_url || faviconFor(r.website_url, 128);
  const brand = r.brand_color || null;
  const color = brand || r.category_color || '#8b5cf6';
  // Tiles stay light in dark mode too, so dark logos (GitHub, Notion…) remain visible.
  const tint = brand && !failed ? { background: `color-mix(in srgb, ${brand} 11%, #ffffff)`, borderColor: `color-mix(in srgb, ${brand} 30%, transparent)` } : {};
  return (
    <div className={cn('relative grid shrink-0 place-items-center overflow-hidden rounded-xl border bg-elev/60 dark:bg-white', className)}
      style={{ width: size, height: size, ...tint, ...(failed || !src ? { background: `linear-gradient(135deg, ${color}, rgb(var(--c-accent2)))` } : {}) }}>
      {!failed && src ? (
        <img src={src} alt="" loading="lazy" width={size} height={size} onError={() => setFailed(true)}
          className="h-[62%] w-[62%] object-contain" referrerPolicy="no-referrer" />
      ) : (
        <span className="font-display font-bold text-white" style={{ fontSize: size * 0.38 }}>{r.name.slice(0, 1)}</span>
      )}
    </div>
  );
}

export function FavoriteButton({ r, className, withLabel }: { r: Pick<Resource, 'id' | 'name'>; className?: string; withLabel?: boolean }) {
  const { isFavorite, toggleFavorite } = useLibrary();
  const on = isFavorite(r.id);
  return (
    <button type="button" onClick={(e) => { e.preventDefault(); e.stopPropagation(); toggleFavorite(r.id, r.name); }}
      aria-pressed={on} aria-label={on ? `Remove ${r.name} from favourites` : `Save ${r.name} to favourites`}
      className={cn(withLabel ? 'btn-ghost' : 'grid h-9 w-9 place-items-center rounded-xl border bg-surface/70 backdrop-blur transition hover:scale-105', on && 'text-pink-500 border-pink-500/40', className)}>
      <Heart className={cn('h-4 w-4 transition', on && 'fill-current')} />
      {withLabel && (on ? 'Saved' : 'Save')}
    </button>
  );
}
