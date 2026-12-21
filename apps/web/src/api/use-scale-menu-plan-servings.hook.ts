import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/api/client';
import { invalidateShoppingLists } from '@/api/shopping-query';

export const useScaleMenuPlanServings = (menuPlanId: number) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ factor }: { factor: number }) =>
      api.patch(`menu-plans/${menuPlanId}/servings`, { factor }).then((r) => r.data),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['menu-plans'] });
      await queryClient.invalidateQueries({ queryKey: ['menu-plans', menuPlanId] });
      await invalidateShoppingLists(queryClient, menuPlanId);
    },
  });
};
