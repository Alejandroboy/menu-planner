import { MutationType, RecipeIngredient } from '@/api/types';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/api/client';
import { invalidateShoppingLists } from '@/api/shopping-query';
import { useNavigate } from '@tanstack/react-router';

type RecipeIngredientPayload = {
  grossWeightG?: number;
  applyColdProcessing?: boolean;
  processingTypeId?: number;
  ingredientId?: number;
  /** Junction row id (`recipe_ingredients.id`), used for UPDATE/DELETE */
  recipeIngredientId?: number;
};

export const useRecipeIngredient = (type: MutationType, recipeId: number) => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      grossWeightG,
      applyColdProcessing,
      processingTypeId,
      ingredientId,
      recipeIngredientId,
    }: RecipeIngredientPayload) => {
      if (type === MutationType.ADD) {
        return api
          .post(`recipes/${recipeId}/ingredients`, {
            grossWeightG,
            applyColdProcessing,
            processingTypeId,
            ingredientId,
          })
          .then((r) => r.data);
      }
      if (type === MutationType.UPDATE) {
        return api
          .patch(`recipes/${recipeId}/ingredients/${recipeIngredientId}`, {
            grossWeightG,
            applyColdProcessing,
            processingTypeId,
            ingredientId,
          })
          .then((r) => r.data);
      }
      if (type === MutationType.DELETE) {
        return api
          .delete(`recipes/${recipeId}/ingredients/${recipeIngredientId}`)
          .then((r) => r.data);
      }
    },

    onSuccess: async (recipeIngredient?: RecipeIngredient) => {
      await queryClient.invalidateQueries({ queryKey: ['recipes'] });
      await queryClient.invalidateQueries({ queryKey: ['recipes', recipeId] });
      await invalidateShoppingLists(queryClient);
      navigate({
        to: '/recipes/$recipeId',
        params: { recipeId: String(recipeIngredient?.recipeId ?? recipeId) },
      });
    },
  });
};
