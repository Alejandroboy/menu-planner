import { createFileRoute } from '@tanstack/react-router';
import { useRecipes } from '@/api/use-recipes.hook';
import { useMenuPlanItem } from '@/api/use-menu-plan-item.hook';
import { MealType, MutationType, Recipe } from '@/api/types';
import { useEffect, useState } from 'react';
import { BackLink, Button, Card, Field, Page, PageHeader, StatusMessage } from '@/components/ui';
import { RequireAuth } from '@/components/require-auth';

export const Route = createFileRoute('/menu-plans_/$menuPlanId/item')({
  component: MenuPlanItemPage,
});

function MenuPlanItemPage() {
  const { menuPlanId } = Route.useParams();
  const { data, isLoading, error } = useRecipes();
  const mutation = useMenuPlanItem(MutationType.ADD, Number(menuPlanId));
  const [form, setForm] = useState({
    recipeId: 0,
    mealType: MealType.BREAKFAST,
    servings: 1,
  });
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    if (!data?.length || hydrated) return;
    const first = data[0] as Recipe;
    setForm((prev) => ({
      ...prev,
      recipeId: first.id,
      servings: first.defaultServings || 1,
    }));
    setHydrated(true);
  }, [data, hydrated]);

  function handleRecipeChange(recipeId: number) {
    const recipe = (data as Recipe[] | undefined)?.find((r) => r.id === recipeId);
    setForm({
      ...form,
      recipeId,
      servings: recipe?.defaultServings || 1,
    });
  }

  function handleSubmit() {
    mutation.mutate({
      recipeId: form.recipeId,
      mealType: form.mealType,
      servings: form.servings,
    });
  }

  if (isLoading) return <StatusMessage title="Загружаем рецепты…" />;

  if (error) {
    return <StatusMessage title="Не удалось загрузить рецепты" description={error.message} />;
  }

  return (
    <RequireAuth>
    <Page>
      <BackLink to="/menu-plans/$menuPlanId" params={{ menuPlanId }}>
        К плану
      </BackLink>
      <PageHeader
        title="Добавить блюдо"
        description="Выберите рецепт, приём пищи и число порций."
      />
      <Card className="max-w-2xl">
        <Field label="Рецепт">
          <select
            value={form.recipeId}
            className="field"
            onChange={(e) => handleRecipeChange(Number(e.target.value))}
          >
            {data.map(({ name, id }: { name: string; id: number }) => {
              return (
                <option key={id} value={id}>
                  {name}
                </option>
              );
            })}
          </select>
        </Field>
        <Field label="Тип питания">
          <select
            value={form.mealType}
            className="field"
            onChange={(e) => setForm({ ...form, mealType: e.target.value as MealType })}
          >
            <option value={MealType.BREAKFAST}>Завтрак</option>
            <option value={MealType.LUNCH}>Обед</option>
            <option value={MealType.DINNER}>Ужин</option>
          </select>
        </Field>
        <Field
          label="Количество порций"
          hint="Подставляется из «Сервировка по умолчанию» рецепта; можно изменить."
        >
          <input
            type="number"
            min={1}
            step={1}
            value={form.servings}
            className="field"
            onChange={(e) => setForm({ ...form, servings: Number(e.target.value) })}
          />
        </Field>
        {mutation.isError ? (
          <p className="mt-3 text-sm text-clay-600">
            {(mutation.error as Error)?.message || 'Не удалось сохранить'}
          </p>
        ) : null}
        <Button
          onClick={handleSubmit}
          className="mt-6"
          disabled={form.recipeId < 1 || form.servings < 1 || mutation.isPending}
        >
          {mutation.isPending ? 'Добавляем…' : 'Добавить'}
        </Button>
      </Card>
    </Page>
    </RequireAuth>
  );
}
