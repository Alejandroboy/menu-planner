import { useQuery } from '@tanstack/react-query';
import { api } from '@/api/client';
import { ProcessingType } from '@/api/types';

export function useProcessingTypes() {
  return useQuery({
    queryKey: ['processing-types'],
    queryFn: () =>
      api.get('/processing-types').then((response) => response.data as ProcessingType[]),
  });
}
