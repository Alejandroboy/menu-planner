import { createFileRoute } from '@tanstack/react-router';
import { useIngredient } from '@/api/use-ingredient.hook';
import { FormIngredient } from '@/components/form-ingredient';
import { BackLink, Card, Page, PageHeader, StatusMessage } from '@/components/ui';
import { RequireAuth } from '@/components/require-auth';

export const Route = createFileRoute('/ingredients_/$ingredientId/update')({
  component: IngredientUpdatePage,
});

function IngredientUpdatePage() {
  const { ingredientId } = Route.useParams();
  const { data, isLoading, error } = useIngredient(Number(ingredientId));
  if (isLoading) {
    return <StatusMessage title="Загружаем ингредиент…" />;
  }

  if (error) {
    return <StatusMessage title="Не удалось загрузить ингредиент" description={error.message} />;
  }

  return (
    <RequireAuth>
    <Page>
      <BackLink to="/ingredients/$ingredientId" params={{ ingredientId }}>
        К ингредиенту
      </BackLink>
      <PageHeader title="Изменить ингредиент" description={data?.name} />
      <Card className="max-w-2xl">
        <FormIngredient
          type="update"
          ingredientId={Number(ingredientId)}
          name={data?.name}
          lossFry={data?.lossFry}
          lossCold={data?.lossCold}
          lossBake={data?.lossBake}
          lossBoil={data?.lossBoil}
          unitId={data?.unitId}
          gramsPerUnit={data?.gramsPerUnit}
          supplierId={data?.supplierId}
          packName={data?.packName}
          packSize={data?.packSize}
        />
      </Card>
    </Page>
    </RequireAuth>
  );
}
