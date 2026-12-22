import { useQuery } from '@tanstack/react-query';
import { api } from '@/api/client';
import { KitchenSettings } from '@/api/types';

export const DEFAULT_SETTINGS: KitchenSettings = {
  id: 1,
  name: 'Меню',
  weekStartsOn: 1,
  catalogPublic: false,
  breakfastLabel: 'Завтрак',
  lunchLabel: 'Обед',
  dinnerLabel: 'Ужин',
  snackLabel: 'Перекус',
  snackEnabled: true,
};

export function useSettings() {
  return useQuery({
    queryKey: ['settings'],
    queryFn: () => api.get('/settings').then((response) => response.data as KitchenSettings),
  });
}
