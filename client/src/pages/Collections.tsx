import { Link, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { FolderHeart, Globe2, Lock, Plus } from 'lucide-react';
import { api } from '@/lib/api';
import type { Collection } from '@/lib/types';
import { cn, timeAgo } from '@/lib/utils';
import { useAuth } from '@/context/auth';
import { Seo } from '@/components/ui/Seo';
import { EmptyState } from '@/components/ui/primitives';

export default function Collections() {
  const { user } = useAuth();
  const [sp, setSp] = useSearchParams();
  const tab = sp.get('tab') === 'mine' ? 'mine' : 'featured';
  const featured = useQuery({ queryKey: ['collections', 'featured'], queryFn: () => api.get<Collection[]>('me/collections/featured') });
  const mine = useQuery({ queryKey: ['collections', 'mine'], queryFn: () => api.get<Collection[]>('me/collections'), enabled: !!user && tab === 'mine' });
  const list = tab === 'mine' ? mine.data : featured.data;

  return (
    <>
      <Seo title="Collections" description="Curated bundles of software, tools and games for every kind of creator, developer and gamer." />
      <div className="container py-14">
        <div className="eyebrow mb-3"><FolderHeart className="h-3.5 w-3.5" /> Collections</div>
        <h1 className="text-4xl font-semibold sm:text-5xl">Curated <span className="text-gradient">collections</span></h1>
        <p className="mt-3 max-w-2xl text-muted">Starter kits from our editors — or build your own lists and share them with a link.</p>
        <div className="mt-8 flex w-fit rounded-xl border p-1 text-sm">
          {(['featured', 'mine'] as const).map((t) => (
            <button key={t} onClick={() => setSp(t === 'mine' ? { tab: 'mine' } : {})} className={cn('rounded-lg px-4 py-2 font-medium', tab === t ? 'bg-accent text-on-accent' : 'text-muted')}>{t === 'featured' ? 'Featured' : 'My collections'}</button>
          ))}
        </div>
        <div className="mt-8">
          {tab === 'mine' && !user ? (
            <EmptyState icon={<FolderHeart className="h-7 w-7" />} title="Sign in to build collections" text="Group resources into lists, keep them private or share them publicly." action={<Link to="/login" className="btn-primary">Sign in</Link>} />
          ) : (tab === 'mine' ? mine.isLoading : featured.isLoading) ? (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">{[0, 1, 2].map((i) => <div key={i} className="skeleton h-56 rounded-3xl" />)}</div>
          ) : !list?.length ? (
            <EmptyState title={tab === 'mine' ? 'You have no collections yet' : 'No featured collections yet'} text={tab === 'mine' ? 'Open any resource and choose “Save to collection”.' : undefined}
              action={tab === 'mine' ? <Link to="/explore" className="btn-primary"><Plus className="h-4 w-4" /> Find resources</Link> : undefined} />
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {list.map((c) => (
                <Link key={c.id} to={`/collections/${c.id}${tab === 'mine' ? '?own=1' : ''}`} className="group relative flex min-h-[220px] flex-col justify-end overflow-hidden rounded-3xl border p-6 transition hover:-translate-y-1">
                  {c.cover_url ? <img src={c.cover_url.replace('w=1600', 'w=800')} alt="" className="absolute inset-0 -z-20 h-full w-full object-cover transition duration-700 group-hover:scale-110" loading="lazy" />
                    : <div className="absolute inset-0 -z-20 bg-gradient-to-br from-accent/30 via-surface to-accent3/20" />}
                  <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black/85 via-black/45 to-black/5" />
                  <span className="mb-auto flex w-fit items-center gap-1.5 rounded-full border bg-bg/60 px-2.5 py-1 text-[11px] text-muted backdrop-blur">{c.is_public ? <><Globe2 className="h-3 w-3" />Public</> : <><Lock className="h-3 w-3" />Private</>}</span>
                  <h2 className="text-xl font-semibold text-white">{c.name}</h2>
                  {c.description && <p className="mt-1 line-clamp-2 text-sm text-white/75">{c.description}</p>}
                  <p className="mt-3 text-xs text-white/60">{c.item_count} resources{c.updated_at ? ` · updated ${timeAgo(c.updated_at)}` : ''}</p>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
