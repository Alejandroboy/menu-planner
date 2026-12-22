import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from '@tanstack/react-router';
import { api } from '@/api/client';
import { invalidateShoppingLists } from '@/api/shopping-query';
import { Ingredient } from '@/api/types';

export const useCreateOrUpdateIngredient = (type: string, ingredientId?: number) => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      name,
      unitId,
      gramsPerUnit,
      lossCold,
      lossFry,
      lossBoil,
      lossBake,
      supplierId,
      packName,
      packSize,
    }: {
      name: string;
      unitId: number;
      gramsPerUnit: number;
      lossCold: number;
      lossFry: number;
      lossBoil: number;
      lossBake: number;
      supplierId?: number | null;
      packName?: string | null;
      packSize?: number | null;
    }) => {
      if (type === 'create') {
        return api
          .post('ingredients', {
            name,
            unitId,
            gramsPerUnit,
            lossCold,
            lossFry,
            lossBoil,
            lossBake,
            supplierId,
            packName,
            packSize,
          })
          .then((r) => r.data);
      }
      if (type === 'update') {
        return api
          .patch(`/ingredients/${ingredientId}`, {
            name,
            unitId,
            gramsPerUnit,
            lossCold,
            lossFry,
            lossBoil,
            lossBake,
            supplierId,
            packName,
            packSize,
          })
          .then((r) => r.data);
      }
    },

    onSuccess: async (ingredient: Ingredient) => {
      await queryClient.invalidateQueries({ queryKey: ['ingredients'] });
      if (type === 'update') {
        await invalidateShoppingLists(queryClient);
      }
      navigate({
        to: '/ingredients/$ingredientId',
        params: { ingredientId: String(ingredient.id) },
      });
    },
  });
};
