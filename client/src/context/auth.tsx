import { createContext, useCallback, useContext, useMemo, type ReactNode } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import type { User } from '@/lib/types';

interface AuthCtx {
  user: User | null;
  loading: boolean;
  isStaff: boolean;
  isAdmin: boolean;
  login: (email: string, password: string, admin?: boolean) => Promise<User>;
  register: (name: string, email: string, password: string) => Promise<User>;
  logout: () => Promise<void>;
  setUser: (u: User | null) => void;
}

const Ctx = createContext<AuthCtx | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const qc = useQueryClient();
  const { data, isLoading } = useQuery({
    queryKey: ['me'],
    queryFn: () => api.get<{ user: User | null }>('auth/me').then((r) => r.user),
    staleTime: 5 * 60_000,
  });
  const setUser = useCallback((u: User | null) => qc.setQueryData(['me'], u), [qc]);

  const login = useCallback(async (email: string, password: string, admin = false) => {
    const { user } = await api.post<{ user: User }>(admin ? 'auth/admin/login' : 'auth/login', { email, password });
    setUser(user);
    qc.invalidateQueries({ predicate: (q) => q.queryKey[0] !== 'me' });
    return user;
  }, [qc, setUser]);

  const register = useCallback(async (name: string, email: string, password: string) => {
    const { user } = await api.post<{ user: User }>('auth/register', { name, email, password });
    setUser(user);
    return user;
  }, [setUser]);

  const logout = useCallback(async () => {
    await api.post('auth/logout');
    setUser(null);
    qc.removeQueries({ predicate: (q) => ['favorites', 'collections', 'recent', 'admin'].includes(String(q.queryKey[0])) });
  }, [qc, setUser]);

  const value = useMemo<AuthCtx>(() => {
    const user = data ?? null;
    return {
      user, loading: isLoading,
      isStaff: !!user && user.role !== 'user',
      isAdmin: !!user && (user.role === 'admin' || user.role === 'superadmin'),
      login, register, logout, setUser,
    };
  }, [data, isLoading, login, register, logout, setUser]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAuth() {
  const c = useContext(Ctx);
  if (!c) throw new Error('useAuth must be used inside AuthProvider');
  return c;
}
