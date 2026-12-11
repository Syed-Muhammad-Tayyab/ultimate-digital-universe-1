import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import type { Category } from '@/lib/types';

export const useCategories = (all = false) =>
  useQuery({
    queryKey: ['categories', all ? 'all' : 'public'],
    queryFn: () => api.get<Category[]>(`categories${all ? '?all=1' : ''}`),
    staleTime: 5 * 60_000,
  });
