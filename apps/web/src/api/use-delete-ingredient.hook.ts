import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/api/client';
import { invalidateShoppingLists } from '@/api/shopping-query';

export const useDeleteIngredient = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id }: { id: number }) =>
      api.delete(`ingredients/${id}`).then((r) => r.data),

    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['ingredients'] });
      await invalidateShoppingLists(queryClient);
    },
  });
};
