import { createFileRoute } from '@tanstack/react-router';
import { MutationType } from '@/api/types';
import { FormRecipe } from '@/components/form-recipe';
import { useRecipe } from '@/api/use-recipe.hook';
import { BackLink, Card, Page, PageHeader, StatusMessage } from '@/components/ui';
import { RequireAuth } from '@/components/require-auth';

export const Route = createFileRoute('/recipes_/$recipeId/update')({
  component: RecipesUpdatePage,
});

function RecipesUpdatePage() {
  const { recipeId } = Route.useParams();

  const { data, isLoading, error } = useRecipe(Number(recipeId));

  if (isLoading) {
    return <StatusMessage title="Загружаем рецепт…" />;
  }

  if (error) {
    return <StatusMessage title="Не удалось загрузить рецепт" description={error.message} />;
  }
  return (
    <RequireAuth>
    <Page>
      <BackLink to="/recipes/$recipeId" params={{ recipeId }}>
        К рецепту
      </BackLink>
      <PageHeader title="Изменить рецепт" description={data.name} />
      <Card className="max-w-2xl">
        <FormRecipe
          type={MutationType.UPDATE}
          recipeId={Number(recipeId)}
          name={data.name}
          description={data.description}
          defaultServings={data.defaultServings}
          portionWeightG={data.portionWeightG}
        />
      </Card>
    </Page>
    </RequireAuth>
  );
}
