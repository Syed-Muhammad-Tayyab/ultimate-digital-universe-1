import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import type { Settings, Stats } from '@/lib/types';

export const useSettings = () =>
  useQuery({ queryKey: ['settings'], queryFn: () => api.get<Settings>('public/settings'), staleTime: 10 * 60_000 });

export const useStats = () =>
  useQuery({ queryKey: ['stats'], queryFn: () => api.get<Stats>('public/stats'), staleTime: 5 * 60_000 });
