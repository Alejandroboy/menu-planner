import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/api/client';
import { invalidateShoppingLists } from '@/api/shopping-query';

export const useDeleteRecipe = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id }: { id: number }) => api.delete(`recipes/${id}`).then((r) => r.data),

    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['recipes'] });
      await invalidateShoppingLists(queryClient);
    },
  });
};
