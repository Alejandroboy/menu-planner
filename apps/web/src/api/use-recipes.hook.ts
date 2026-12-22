import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { api } from '@/api/client';
import { Recipe } from '@/api/types';
import { PageResult } from '@/lib/list-page';

export const useRecipes = () => {
  return useQuery({
    queryKey: ['recipes'],
    queryFn: () => api.get(`/recipes`).then((r) => r.data),
  });
};

export function useRecipePage(params: { q: string; offset: number; limit: number }) {
  return useQuery({
    queryKey: ['recipes', 'page', params],
    queryFn: () =>
      api.get('/recipes', { params }).then((response) => response.data as PageResult<Recipe>),
    placeholderData: keepPreviousData,
  });
}
