import { useQuery } from '@tanstack/react-query';
import { api } from './client';
import { Trip } from './types';

export function useTrips() {
  return useQuery({
    queryKey: ['trips'],
    queryFn: () => api.get('/trips').then((response) => response.data as Trip[]),
  });
}

export function useTrip(tripId: number) {
  return useQuery({
    queryKey: ['trips', tripId],
    queryFn: () => api.get(`/trips/${tripId}`).then((response) => response.data as Trip),
    enabled: tripId > 0,
  });
}
