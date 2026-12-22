import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { api } from './client';
import { MenuPlan } from './types';
import { PageResult } from '@/lib/list-page';

export function useMenuPlans() {
  return useQuery({
    queryKey: ['menu-plans'],
    queryFn: () => api.get(`/menu-plans`).then((r) => r.data),

  });
}

export function useMenuPlanPage(params: {
  q: string;
  offset: number;
  limit: number;
  archived?: 'true' | 'false';
}) {
  return useQuery({
    queryKey: ['menu-plans', 'page', params],
    queryFn: () =>
      api.get('/menu-plans', { params }).then((response) => response.data as PageResult<MenuPlan>),
    placeholderData: keepPreviousData,
  });
}
