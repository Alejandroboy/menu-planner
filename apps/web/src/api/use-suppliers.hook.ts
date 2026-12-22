import { useQuery } from '@tanstack/react-query';
import { api } from '@/api/client';
import { Supplier } from '@/api/types';

export function useSuppliers() {
  return useQuery({
    queryKey: ['suppliers'],
    queryFn: () => api.get('/suppliers').then((response) => response.data as Supplier[]),
  });
}
