import { useQuery } from '@tanstack/react-query';
import { api } from '@/api/client';
import { shoppingQueryKey } from '@/api/shopping-query';

export const useShoppingList = (id?: number) => {
  return useQuery({
    queryKey: shoppingQueryKey(id ?? 0),
    queryFn: async () => api.get(`/shopping/${id}`).then((r) => r.data),
    enabled: Number.isFinite(id),
  });
};
