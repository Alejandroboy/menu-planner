import { createFileRoute } from '@tanstack/react-router';
import { useRecipes } from '@/api/use-recipes.hook';
import { useMenuPlanItem } from '@/api/use-menu-plan-item.hook';
import { MealType, MutationType, Recipe } from '@/api/types';
import { useEffect, useState } from 'react';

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

  if (isLoading) return <span>Loading .....</span>;

  if (error) return <span>{error.message}</span>;

  return (
    <div className="p-4">
      <label className="block">
        <span className="text-sm font-medium">Рецепт</span>
        <select
          value={form.recipeId}
          className="mt-1 w-full rounded-xl border p-3 outline-none"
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
      </label>
      <label className="block">
        <span className="text-sm font-medium">Тип питания</span>
        <select
          value={form.mealType}
          className="mt-1 w-full rounded-xl border p-3 outline-none"
          onChange={(e) => setForm({ ...form, mealType: e.target.value as MealType })}
        >
          <option value={MealType.BREAKFAST}>Завтрак</option>
          <option value={MealType.LUNCH}>Обед</option>
          <option value={MealType.DINNER}>Ужин</option>
        </select>
      </label>
      <label className="block">
        <span className="text-sm font-medium">Количество порций</span>
        <input
          type="number"
          value={form.servings}
          className="mt-1 w-full rounded-xl border p-3 outline-none"
          onChange={(e) => setForm({ ...form, servings: Number(e.target.value) })}
        />
        <span className="text-xs text-gray-500">
          Подставляется из «Сервировка по умолчанию» рецепта; можно изменить.
        </span>
      </label>
      <button
        onClick={handleSubmit}
        disabled={form.recipeId < 1 || mutation.isPending}
        className="rounded-md border bg-gray-50 p-3 mt-[20px] disabled:opacity-50"
      >
        Добавить
      </button>
    </div>
  );
}
