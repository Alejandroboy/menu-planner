import type { QueryClient } from '@tanstack/react-query';

export const shoppingQueryKey = (menuPlanId: number) => ['shopping', menuPlanId] as const;

export function invalidateShoppingLists(queryClient: QueryClient, _menuPlanId?: number) {
  return queryClient.invalidateQueries({
    queryKey: ['shopping'],
  });
}
