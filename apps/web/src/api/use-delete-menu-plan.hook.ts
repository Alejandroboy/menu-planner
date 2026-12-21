import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/api/client';
import { shoppingQueryKey } from '@/api/shopping-query';

export const useDeleteMenuPlan = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id }: { id: number }) =>
      api.delete(`menu-plans/${id}`).then((r) => r.data),

    onSuccess: (_data, { id }) => {
      queryClient.invalidateQueries({ queryKey: ['menu-plans'] });
      queryClient.removeQueries({ queryKey: shoppingQueryKey(id) });
    },
  });
};
