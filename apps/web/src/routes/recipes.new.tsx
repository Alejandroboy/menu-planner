import { createFileRoute } from '@tanstack/react-router';
import { FormRecipe } from '@/components/form-recipe';
import { MutationType } from '@/api/types';
import { BackLink, Card, Page, PageHeader } from '@/components/ui';

export const Route = createFileRoute('/recipes/new')({
  component: RecipesNewPage,
});

function RecipesNewPage() {
  return (
    <Page>
      <BackLink to="/recipes">К рецептам</BackLink>
      <PageHeader
        title="Новый рецепт"
        description="Сначала сохраните карточку, затем добавьте состав."
      />
      <Card className="max-w-2xl">
        <FormRecipe type={MutationType.CREATE} />
      </Card>
    </Page>
  );
}
