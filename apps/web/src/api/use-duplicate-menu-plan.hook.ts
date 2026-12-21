import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from '@tanstack/react-router';
import { api } from '@/api/client';
import { MenuPlan } from '@/api/types';
import { invalidateShoppingLists } from '@/api/shopping-query';

export const useDuplicateMenuPlan = (menuPlanId: number) => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      name,
      date,
      servingsFactor,
    }: {
      name: string;
      date: string;
      servingsFactor: number;
    }) =>
      api
        .post(`menu-plans/${menuPlanId}/duplicate`, {
          name,
          date: new Date(date),
          servingsFactor,
        })
        .then((r) => r.data as MenuPlan),
    onSuccess: async (plan) => {
      await queryClient.invalidateQueries({ queryKey: ['menu-plans'] });
      await invalidateShoppingLists(queryClient);
      navigate({ to: '/menu-plans/$menuPlanId', params: { menuPlanId: String(plan.id) } });
    },
  });
};
