import { createFileRoute } from '@tanstack/react-router';
import { FormIngredient } from '@/components/form-ingredient';
import { BackLink, Card, Page, PageHeader } from '@/components/ui';

export const Route = createFileRoute('/ingredients/new')({
  component: IngredientsNewPage,
});

function IngredientsNewPage() {
  return (
    <Page>
      <BackLink to="/ingredients">К ингредиентам</BackLink>
      <PageHeader title="Новый ингредиент" description="Укажите единицу и коэффициенты выхода." />
      <Card className="max-w-2xl">
        <FormIngredient type="create" />
      </Card>
    </Page>
  );
}
