import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { api } from '@/api/client';
import { Ingredient } from '@/api/types';
import { PageResult } from '@/lib/list-page';

export const useIngredients = () => {
  return useQuery({
    queryKey: ['ingredients'],
    queryFn: () => api.get(`/ingredients`).then((r) => r.data),
  });
};

export function useIngredientPage(params: { q: string; offset: number; limit: number }) {
  return useQuery({
    queryKey: ['ingredients', 'page', params],
    queryFn: () =>
      api
        .get('/ingredients', { params })
        .then((response) => response.data as PageResult<Ingredient>),
    placeholderData: keepPreviousData,
  });
}
