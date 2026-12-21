import { createFileRoute } from '@tanstack/react-router';
import { useEffect, useState } from 'react';
import { MutationType } from '@/api/types';
import { useRecipeIngredient } from '@/api/use-recipe-ingredient.hook';
import { useIngredients } from '@/api/use-ingredients.hook';
import { BackLink, Button, Card, Field, Page, PageHeader, StatusMessage } from '@/components/ui';

export const Route = createFileRoute('/recipes_/$recipeId/item')({
  component: RecipeItemPage,
});

function RecipeItemPage() {
  const { recipeId } = Route.useParams();
  const { data, isLoading, error } = useIngredients();
  const mutation = useRecipeIngredient(MutationType.ADD, Number(recipeId));
  const [form, setForm] = useState({
    grossWeightG: 0,
    applyColdProcessing: false,
    processingTypeId: 4,
    ingredientId: 0,
  });

  useEffect(() => {
    if (data?.[0] && form.ingredientId === 0) {
      setForm((current) => ({ ...current, ingredientId: data[0].id }));
    }
  }, [data, form.ingredientId]);

  if (isLoading) {
    return <StatusMessage title="Загружаем ингредиенты…" />;
  }

  if (error) {
    return <StatusMessage title="Не удалось загрузить ингредиенты" description={error.message} />;
  }

  function handleSubmit() {
    mutation.mutate({
      grossWeightG: form.grossWeightG,
      applyColdProcessing: form.applyColdProcessing,
      processingTypeId: form.processingTypeId,
      ingredientId: form.ingredientId,
    });
  }

  return (
    <Page>
      <BackLink to="/recipes/$recipeId" params={{ recipeId }}>
        К рецепту
      </BackLink>
      <PageHeader
        title="Добавить ингредиент"
        description="Укажите продукт, вес брутто и обработку."
      />
      <Card className="max-w-2xl">
        <Field label="Ингредиент">
          <select
            value={form.ingredientId}
            className="field"
            onChange={(e) => setForm({ ...form, ingredientId: Number(e.target.value) })}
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
        <Field label="Холодная обработка">
          <select
            className="field"
            value={form.applyColdProcessing ? 1 : 0}
            onChange={(e) =>
              setForm({ ...form, applyColdProcessing: Number(e.target.value) === 1 })
            }
          >
            <option value={0}>Нет</option>
            <option value={1}>Да</option>
          </select>
        </Field>
        <Field label="Тип обработки">
          <select
            className="field"
            value={form.processingTypeId}
            onChange={(e) => setForm({ ...form, processingTypeId: Number(e.target.value) })}
          >
            <option value={1}>Варка</option>
            <option value={2}>Жарка</option>
            <option value={3}>Запекание</option>
            <option value={4}>Нет обработки</option>
          </select>
        </Field>
        <Field label="Масса брутто, г">
          <input
            type="number"
            value={form.grossWeightG}
            onChange={(e) => setForm({ ...form, grossWeightG: Number(e.target.value) })}
            className="field"
          />
        </Field>
        <Button onClick={handleSubmit} className="mt-6" disabled={mutation.isPending}>
          {mutation.isPending ? 'Добавляем…' : 'Добавить'}
        </Button>
      </Card>
    </Page>
  );
}
