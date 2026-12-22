import { useQuery } from '@tanstack/react-query';
import { api } from '@/api/client';
import { Unit } from '@/api/types';

export function useUnits() {
  return useQuery({
    queryKey: ['units'],
    queryFn: () => api.get('/units').then((response) => response.data as Unit[]),
  });
}
