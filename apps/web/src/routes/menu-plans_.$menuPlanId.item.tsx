import { createFileRoute } from '@tanstack/react-router';
import { useRecipes } from '@/api/use-recipes.hook';
import { useMenuPlan } from '@/api/use-menu-plan.hook';
import { useMenuPlanItem } from '@/api/use-menu-plan-item.hook';
import { MealType, MenuPlan, MutationType, Recipe } from '@/api/types';
import { useEffect, useState } from 'react';
import { BackLink, Button, Card, Field, Page, PageHeader, StatusMessage } from '@/components/ui';
import { SearchableSelect } from '@/components/searchable-select';
import { RequireAuth } from '@/components/require-auth';
import { isRecipeComplete, recipeOptionLabel } from '@/lib/recipe-completeness';
import { DEFAULT_SETTINGS, useSettings } from '@/api/use-settings.hook';
import { mealLabels, mealOrder } from '@/lib/meal-labels';
import { planItemServings } from '@/lib/plan-servings';

type ItemSearch = {
  menuPlanItemId?: number;
};

export const Route = createFileRoute('/menu-plans_/$menuPlanId/item')({
  validateSearch: (search: Record<string, unknown>): ItemSearch => ({
    menuPlanItemId:
      search.menuPlanItemId !== undefined && search.menuPlanItemId !== ''
        ? Number(search.menuPlanItemId)
        : undefined,
  }),
  component: MenuPlanItemPage,
});

function MenuPlanItemPage() {
  const { menuPlanId } = Route.useParams();
  const { menuPlanItemId } = Route.useSearch();
  const isEdit = Number.isFinite(menuPlanItemId) && (menuPlanItemId as number) > 0;

  const { data, isLoading, error } = useRecipes();
  const {
    data: planData,
    isLoading: planLoading,
    error: planError,
  } = useMenuPlan(Number(menuPlanId));
  const settings = useSettings().data ?? DEFAULT_SETTINGS;
  const labels = mealLabels(settings);
  const meals = mealOrder(settings);
  const mutation = useMenuPlanItem(
    isEdit ? MutationType.UPDATE : MutationType.ADD,
    Number(menuPlanId),
  );
  const [form, setForm] = useState({
    recipeId: 0,
    mealType: MealType.BREAKFAST,
    servings: 1,
  });
  const [hydrated, setHydrated] = useState(false);

  const plan = planData as MenuPlan | undefined;
  const editingItem = isEdit ? plan?.items.find((item) => item.id === menuPlanItemId) : undefined;
  const selectedRecipe = (data as Recipe[] | undefined)?.find(
    (recipe) => recipe.id === form.recipeId,
  );
  const selectedRecipeReady = selectedRecipe ? isRecipeComplete(selectedRecipe) : false;

  useEffect(() => {
    if (!data?.length || hydrated) return;

    if (isEdit) {
      if (!plan) return;
      if (!editingItem) return;
      setForm({
        recipeId: editingItem.recipeId,
        mealType: (editingItem.mealType as MealType | null) ?? MealType.BREAKFAST,
        servings: editingItem.servings,
      });
      setHydrated(true);
      return;
    }

    setHydrated(true);
  }, [data, hydrated, isEdit, plan, editingItem]);

  function handleRecipeChange(recipeId: number) {
    const recipe = (data as Recipe[] | undefined)?.find((r) => r.id === recipeId);
    setForm((current) => ({
      ...current,
      recipeId,
      servings: planItemServings({
        planServings: plan?.defaultServings,
        itemServings: plan?.items.map((item) => item.servings),
        recipeServings: recipe?.defaultServings,
      }),
    }));
  }

  function handleSubmit() {
    mutation.mutate({
      recipeId: form.recipeId,
      mealType: form.mealType,
      servings: form.servings,
      ...(isEdit ? { menuPlanItemId } : {}),
    });
  }

  if (isLoading || (isEdit && planLoading)) {
    return <StatusMessage title="Загружаем блюдо…" />;
  }

  if (error) {
    return <StatusMessage title="Не удалось загрузить рецепты" description={error.message} />;
  }

  if (isEdit && planError) {
    return <StatusMessage title="Не удалось загрузить план" description={planError.message} />;
  }

  if (isEdit && plan && !editingItem) {
    return (
      <StatusMessage
        title="Блюдо не найдено"
        description="Вернитесь к плану и выберите позицию ещё раз."
      />
    );
  }

  if (!data?.length) {
    return (
      <StatusMessage
        title="Нет рецептов"
        description="Сначала добавьте рецепт, затем блюдо в план."
      />
    );
  }

  if (isEdit && !hydrated) {
    return <StatusMessage title="Загружаем блюдо…" />;
  }

  return (
    <RequireAuth>
      <Page>
        <BackLink to="/menu-plans/$menuPlanId" params={{ menuPlanId }}>
          К плану
        </BackLink>
        <PageHeader
          title={isEdit ? 'Изменить блюдо' : 'Добавить блюдо'}
          description="Выберите рецепт, приём пищи и число порций."
        />
        <Card className="max-w-2xl">
          <SearchableSelect
            label="Рецепт"
            searchLabel="Найти рецепт"
            placeholder="Выберите рецепт"
            value={form.recipeId}
            onChange={handleRecipeChange}
            options={(data as Recipe[]).map((recipe) => ({
              value: recipe.id,
              label: recipeOptionLabel(recipe),
              disabled: !isRecipeComplete(recipe),
            }))}
          />
          <Field label="Тип питания">
            <select
              value={form.mealType}
              className="field"
              onChange={(e) =>
                setForm((current) => ({ ...current, mealType: e.target.value as MealType }))
              }
            >
              {meals.map((mealType) => (
                <option key={mealType} value={mealType}>
                  {labels[mealType]}
                </option>
              ))}
            </select>
          </Field>
          <Field
            label="Количество порций"
            hint="Подставляется из порций плана; можно изменить для этого блюда."
          >
            <input
              type="number"
              min={1}
              step={1}
              value={form.servings}
              className="field"
              onChange={(e) =>
                setForm((current) => ({ ...current, servings: Number(e.target.value) }))
              }
            />
          </Field>
          {selectedRecipe && !selectedRecipeReady ? (
            <p className="mt-3 text-sm text-clay-600">
              У этого рецепта нет состава или веса брутто, поэтому его нельзя добавить в план.
            </p>
          ) : null}
          {mutation.isError ? (
            <p className="mt-3 text-sm text-clay-600">
              {(mutation.error as Error)?.message || 'Не удалось сохранить'}
            </p>
          ) : null}
          <Button
            onClick={handleSubmit}
            className="mt-6"
            disabled={
              !hydrated ||
              form.recipeId < 1 ||
              form.servings < 1 ||
              mutation.isPending ||
              !selectedRecipeReady
            }
          >
            {mutation.isPending ? 'Сохраняем…' : isEdit ? 'Сохранить' : 'Добавить'}
          </Button>
        </Card>
      </Page>
    </RequireAuth>
  );
}
