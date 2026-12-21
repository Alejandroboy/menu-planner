import { createFileRoute } from '@tanstack/react-router';
import { useRecipes } from '@/api/use-recipes.hook';
import { useMenuPlanItem } from '@/api/use-menu-plan-item.hook';
import { MealType, MutationType } from '@/api/types';
import { useEffect, useState } from 'react';
import { BackLink, Button, Card, Field, Page, PageHeader, StatusMessage } from '@/components/ui';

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

  useEffect(() => {
    if (data?.[0] && form.recipeId === 0) {
      setForm((current) => ({ ...current, recipeId: data[0].id }));
    }
  }, [data, form.recipeId]);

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
            onChange={(e) => setForm({ ...form, recipeId: Number(e.target.value) })}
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
        <Field label="Количество порций">
          <input
            type="number"
            value={form.servings}
            className="field"
            onChange={(e) => setForm({ ...form, servings: Number(e.target.value) })}
          />
        </Field>
        <Button onClick={handleSubmit} className="mt-6" disabled={mutation.isPending}>
          {mutation.isPending ? 'Добавляем…' : 'Добавить'}
        </Button>
      </Card>
    </Page>
  );
}
