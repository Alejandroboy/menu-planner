import type { QueryClient } from '@tanstack/react-query';

export const shoppingQueryKey = (menuPlanId: number) => ['shopping', menuPlanId] as const;

export function invalidateShoppingLists(queryClient: QueryClient, menuPlanId?: number) {
  return queryClient.invalidateQueries({
    queryKey: menuPlanId === undefined ? ['shopping'] : shoppingQueryKey(menuPlanId),
  });
}
