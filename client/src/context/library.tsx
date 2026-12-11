import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { api } from '@/lib/api';
import { storage } from '@/lib/utils';
import { useAuth } from './auth';

/**
 * The user's personal library: favourites, compare tray and recently viewed.
 * Works for guests (localStorage) and syncs to the account after sign-in.
 */
interface LibraryCtx {
  favoriteIds: Set<number>;
  isFavorite: (id: number) => boolean;
  toggleFavorite: (id: number, name?: string) => Promise<void>;
  compare: string[];
  toggleCompare: (slug: string, name?: string) => void;
  clearCompare: () => void;
  recent: string[];
  pushRecent: (slug: string) => void;
  clearRecent: () => void;
}

const Ctx = createContext<LibraryCtx | null>(null);
const favStore = storage<number[]>('udu-favorites', []);
const cmpStore = storage<string[]>('udu-compare', []);
const recentStore = storage<string[]>('udu-recent', []);

export function LibraryProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const qc = useQueryClient();
  const [guestFavs, setGuestFavs] = useState<number[]>(favStore.get);
  const [compare, setCompare] = useState<string[]>(cmpStore.get);
  const [recent, setRecent] = useState<string[]>(recentStore.get);

  const { data: serverFavs } = useQuery({
    queryKey: ['favorites', 'ids', user?.id],
    queryFn: () => api.get<number[]>('me/favorites/ids'),
    enabled: !!user,
  });

  // Merge guest favourites into the account once after login
  const merged = useRef(false);
  useEffect(() => {
    if (!user || merged.current || !guestFavs.length) return;
    merged.current = true;
    Promise.all(guestFavs.map((id) => api.post(`me/favorites/${id}`).catch(() => null))).then(() => {
      favStore.set([]); setGuestFavs([]);
      qc.invalidateQueries({ queryKey: ['favorites'] });
      toast.success('Your saved favourites were added to your account');
    });
  }, [user, guestFavs, qc]);

  const favoriteIds = useMemo(() => new Set(user ? serverFavs || [] : guestFavs), [user, serverFavs, guestFavs]);

  const toggleFavorite = useCallback(async (id: number, name?: string) => {
    const on = favoriteIds.has(id);
    if (!user) {
      const next = on ? guestFavs.filter((x) => x !== id) : [...guestFavs, id];
      setGuestFavs(next); favStore.set(next);
    } else {
      qc.setQueryData<number[]>(['favorites', 'ids', user.id], (old = []) => (on ? old.filter((x) => x !== id) : [...old, id]));
      try {
        if (on) await api.del(`me/favorites/${id}`); else await api.post(`me/favorites/${id}`);
        qc.invalidateQueries({ queryKey: ['favorites', 'list'] });
      } catch (e) {
        qc.invalidateQueries({ queryKey: ['favorites'] });
        toast.error((e as Error).message);
        return;
      }
    }
    toast.success(on ? `Removed ${name || 'resource'} from favourites` : `Saved ${name || 'resource'} to favourites`);
  }, [favoriteIds, user, guestFavs, qc]);

  const toggleCompare = useCallback((slug: string, name?: string) => {
    setCompare((prev) => {
      let next: string[];
      if (prev.includes(slug)) next = prev.filter((s) => s !== slug);
      else if (prev.length >= 4) { toast.error('You can compare up to 4 resources'); return prev; }
      else { next = [...prev, slug]; toast.success(`${name || 'Resource'} added to compare`); }
      cmpStore.set(next);
      return next;
    });
  }, []);

  const pushRecent = useCallback((slug: string) => {
    setRecent((prev) => {
      const next = [slug, ...prev.filter((s) => s !== slug)].slice(0, 20);
      recentStore.set(next);
      return next;
    });
  }, []);

  const value: LibraryCtx = {
    favoriteIds,
    isFavorite: (id) => favoriteIds.has(id),
    toggleFavorite,
    compare,
    toggleCompare,
    clearCompare: () => { setCompare([]); cmpStore.set([]); },
    recent,
    pushRecent,
    clearRecent: () => { setRecent([]); recentStore.set([]); if (user) api.del('me/recent').catch(() => {}); },
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useLibrary() {
  const c = useContext(Ctx);
  if (!c) throw new Error('useLibrary must be used inside LibraryProvider');
  return c;
}
