import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from '@tanstack/react-router';
import { api } from '@/api/client';
import { Trip } from '@/api/types';

export function useCreateTrip() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: {
      name: string;
      startDate: string;
      days: number;
      servings: number;
    }) => api.post('/trips', payload).then((response) => response.data as Trip),
    onSuccess: async (trip) => {
      await queryClient.invalidateQueries({ queryKey: ['trips'] });
      await queryClient.invalidateQueries({ queryKey: ['menu-plans'] });
      navigate({ to: '/trips/$tripId', params: { tripId: String(trip.id) } });
    },
  });
}
