import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from '@tanstack/react-router';
import { api } from '@/api/client';
import { Recipe } from '@/api/types';

export const useDuplicateRecipe = (recipeId: number) => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ name }: { name?: string } = {}) =>
      api.post(`recipes/${recipeId}/duplicate`, name ? { name } : {}).then((r) => r.data as Recipe),
    onSuccess: async (recipe) => {
      await queryClient.invalidateQueries({ queryKey: ['recipes'] });
      navigate({ to: '/recipes/$recipeId', params: { recipeId: String(recipe.id) } });
    },
  });
};
