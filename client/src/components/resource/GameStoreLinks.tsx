import { ArrowUpRight, Download, ShoppingCart, Store } from 'lucide-react';
import type { GameStore, Pricing } from '@/lib/types';
import { cn, goUrl, storeUrl } from '@/lib/utils';

const host = (u?: string) => { try { return u ? new URL(u).hostname.replace(/^www\./, '') : ''; } catch { return ''; } };
export const isPaid = (p: Pricing) => p === 'paid';

/** The publisher's own button: buy (paid games) or download / play free (free-to-play games). */
export function OfficialGetButton({ g, className }: { g: { slug: string; pricing: Pricing; download_url: string | null }; className?: string }) {
  const paid = isPaid(g.pricing);
  return (
    <a href={goUrl(g.slug, !paid && g.download_url ? 'download' : 'website')} target="_blank" rel="noopener noreferrer nofollow"
      className={cn('btn-primary', className)}>
      {paid ? <ShoppingCart className="h-4 w-4" /> : <Download className="h-4 w-4" />}
      {paid ? 'Buy from official site' : g.download_url ? 'Download free — official' : 'Play free — official site'}
    </a>
  );
}

/** Row of store buttons that open each store's search for this game through the /go/ gateway. */
export function StoreButtons({ slug, stores, size = 'md' }: { slug: string; stores: GameStore[]; size?: 'sm' | 'md' }) {
  return (
    <div className={cn('grid gap-2', size === 'sm' ? 'grid-cols-2' : 'sm:grid-cols-2')}>
      {stores.map((s) => (
        <a key={s.id} href={storeUrl(slug, s.id)} target="_blank" rel="noopener noreferrer nofollow"
          className={cn('group flex items-center gap-2.5 rounded-xl border bg-surface px-3 transition hover:border-accent/50 hover:bg-accent/5',
            size === 'sm' ? 'h-10 text-xs' : 'h-12 text-sm')}>
          <span className={cn('grid shrink-0 place-items-center rounded-lg', size === 'sm' ? 'h-6 w-6' : 'h-8 w-8',
            s.type === 'official' ? 'bg-accent/10 text-accent' : 'bg-elev text-muted')}>
            <Store className={size === 'sm' ? 'h-3.5 w-3.5' : 'h-4 w-4'} />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate font-semibold">{s.name}</span>
            {size === 'md' && <span className="block truncate font-mono text-[10px] text-subtle">{s.host || host(s.url)}</span>}
          </span>
          <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-subtle transition group-hover:text-accent" />
        </a>
      ))}
    </div>
  );
}
