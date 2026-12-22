import { createFileRoute, Link } from '@tanstack/react-router';
import { useIngredient } from '@/api/use-ingredient.hook';
import { Ingredient } from '@/api/types';
import { BackLink, Page, PageHeader, Stat, StatusMessage, buttonClass } from '@/components/ui';
import { useAuth } from '@/auth';

export const Route = createFileRoute('/ingredients/$ingredientId')({
  component: IngredientPage,
});

function IngredientPage() {
  const { ingredientId } = Route.useParams();
  const { data, isLoading, error } = useIngredient(Number(ingredientId));
  const { canWrite } = useAuth();

  if (isLoading) {
    return <StatusMessage title="Загружаем ингредиент…" />;
  }

  if (error) {
    return <StatusMessage title="Не удалось загрузить ингредиент" description={error.message} />;
  }

  const ingredient = data as Ingredient;

  return (
    <Page>
      <BackLink to="/ingredients">К ингредиентам</BackLink>
      <PageHeader
        eyebrow="Продукт"
        title={ingredient.name ?? 'Ингредиент'}
        description="Единица измерения и коэффициенты выхода после обработки."
        actions={
          canWrite ? (
            <Link
              to="/ingredients/$ingredientId/update"
              params={{ ingredientId }}
              className={buttonClass({ variant: 'secondary' })}
            >
              Изменить
            </Link>
          ) : null
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <Stat label="Единица" value={ingredient.unit?.name ?? '—'} />
        <Stat label="Грамм на единицу" value={ingredient.gramsPerUnit ?? '—'} />
        <Stat label="Холодная обработка" value={ingredient.lossCold ?? '—'} />
        <Stat label="Жарка" value={ingredient.lossFry ?? '—'} />
        <Stat label="Варка" value={ingredient.lossBoil ?? '—'} />
        <Stat label="Запекание" value={ingredient.lossBake ?? '—'} />
        <Stat label="Поставщик" value={ingredient.supplier?.name ?? '—'} />
        <Stat
          label="Фасовка"
          value={
            ingredient.packSize
              ? `${ingredient.packSize} ${ingredient.unit?.name ?? ''} · ${ingredient.packName || 'упаковка'}`
              : '—'
          }
        />
      </div>
    </Page>
  );
}
