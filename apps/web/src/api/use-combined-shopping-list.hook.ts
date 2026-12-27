import { useQuery } from '@tanstack/react-query';
import { api } from '@/api/client';

export const useCombinedShoppingList = ({
  planIds,
  from,
  to,
  tripId,
}: {
  planIds?: number[];
  from?: string;
  to?: string;
  tripId?: number;
}) => {
  const ids = (planIds ?? []).slice().sort((a, b) => a - b);
  const enabled = Boolean(tripId) || ids.length > 0 || Boolean(from && to);

  return useQuery({
    queryKey: ['shopping', 'combined', ids, from ?? null, to ?? null, tripId ?? null],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (tripId) {
        params.set('tripId', String(tripId));
      } else if (ids.length > 0) {
        params.set('planIds', ids.join(','));
      } else if (from && to) {
        params.set('from', from);
        params.set('to', to);
      }
      return api.get(`/shopping?${params.toString()}`).then((r) => r.data);
    },
    enabled,
  });
};
