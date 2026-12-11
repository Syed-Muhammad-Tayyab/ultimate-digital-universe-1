import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Heart } from 'lucide-react';
import { api } from '@/lib/api';
import type { Paged, Resource } from '@/lib/types';
import { useAuth } from '@/context/auth';
import { useLibrary } from '@/context/library';
import { Seo } from '@/components/ui/Seo';
import { EmptyState } from '@/components/ui/primitives';
import { ResourceCard, ResourceGridSkeleton } from '@/components/resource/ResourceCard';
import { RecentlyViewed } from '@/components/resource/RecentlyViewed';

export default function Favorites() {
  const { user } = useAuth();
  const { favoriteIds } = useLibrary();
  const ids = [...favoriteIds];
  const { data, isLoading } = useQuery({
    queryKey: ['favorites', 'list', user?.id ?? 'guest', user ? null : ids],
    queryFn: () => user ? api.get<Resource[]>('me/favorites') : api.get<Paged<Resource>>(`resources?ids=${ids.join(',')}&limit=60`).then((r) => r.items),
    enabled: !!user || ids.length > 0,
  });
  const items = (data || []).filter((r) => favoriteIds.has(r.id));

  return (
    <>
      <Seo title="Your favourites" noindex />
      <div className="container py-14">
        <div className="eyebrow mb-3"><Heart className="h-3.5 w-3.5" /> Library</div>
        <h1 className="text-4xl font-semibold sm:text-5xl">Your favourites</h1>
        <p className="mt-3 text-muted">{user ? 'Synced to your account across devices.' : <>Saved on this device. <Link to="/login" className="font-semibold text-accent">Sign in</Link> to sync them to your account.</>}</p>
        <div className="mt-10">
          {isLoading ? <ResourceGridSkeleton count={4} /> : !items.length ? (
            <EmptyState icon={<Heart className="h-7 w-7" />} title="No favourites yet" text="Tap the heart on any resource to save it here for later." action={<Link to="/explore" className="btn-primary">Explore resources</Link>} />
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{items.map((r) => <ResourceCard key={r.id} r={r} />)}</div>
          )}
        </div>
        <div id="recent" className="scroll-mt-28"><RecentlyViewed className="mt-16" /></div>
      </div>
    </>
  );
}
