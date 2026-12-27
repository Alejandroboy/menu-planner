import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/api/client';

type ChecklistResponse = {
  scope: string;
  names: string[];
};

export function shoppingChecklistQueryKey(scope: string) {
  return ['shopping', 'checklist', scope] as const;
}

export function useShoppingChecklist(scope?: string) {
  return useQuery({
    queryKey: shoppingChecklistQueryKey(scope ?? ''),
    queryFn: async () =>
      api
        .get('/shopping/checklist', { params: { scope } })
        .then((response) => response.data as ChecklistResponse),
    enabled: Boolean(scope),
    refetchInterval: 4000,
    refetchOnWindowFocus: true,
  });
}

export function useToggleShoppingCheck(scope?: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ name, checked }: { name: string; checked: boolean }) =>
      api
        .put('/shopping/checklist', { scope, name, checked })
        .then((response) => response.data as ChecklistResponse),
    onSuccess: (data) => {
      if (scope) {
        queryClient.setQueryData(shoppingChecklistQueryKey(scope), data);
      }
    },
  });
}

export function useResetShoppingChecklist(scope?: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () =>
      api
        .post('/shopping/checklist/reset', { scope })
        .then((response) => response.data as ChecklistResponse),
    onSuccess: (data) => {
      if (scope) {
        queryClient.setQueryData(shoppingChecklistQueryKey(scope), data);
      }
    },
  });
}
