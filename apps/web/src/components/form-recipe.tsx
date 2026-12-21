import { MutationType } from '@/api/types';
import { useCreateOrUpdateRecipe } from '@/api/use-create-or-update-recipe.hook';
import { Button, Field } from '@/components/ui';
import { useState } from 'react';

export const FormRecipe = ({
  type,
  recipeId,
  name = '',
  portionWeightG = 0,
  defaultServings = 0,
  description = '',
}: {
  type: MutationType;
  recipeId?: number;
  name?: string;
  portionWeightG?: number;
  defaultServings?: number;
  description?: string;
}) => {
  const mutation = useCreateOrUpdateRecipe(type, recipeId);
  const [form, setForm] = useState({
    name,
    portionWeightG,
    defaultServings,
    description,
  });
  function handleSubmit() {
    mutation.mutate({
      defaultServings: form.defaultServings,
      name: form.name,
      portionWeightG: form.portionWeightG,
      description: form.description,
    });
  }

  return (
    <div>
      <Field label="Название">
        <input
          className="field"
          type="text"
          placeholder="Например, лагман"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
        />
      </Field>
      <Field label="Описание">
        <textarea
          className="field min-h-28"
          placeholder="Коротко о блюде"
          value={form.description ?? ''}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
        />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field
          label="Сервировка по умолчанию"
          hint="Сколько порций подставлять при добавлении рецепта в план меню."
        >
          <input
            className="field"
            type="number"
            placeholder="Количество"
            value={form.defaultServings}
            onChange={(e) => setForm({ ...form, defaultServings: Number(e.target.value) })}
          />
        </Field>
        <Field label="Вес порции, г">
          <input
            className="field"
            type="number"
            placeholder="Вес в г"
            value={form.portionWeightG}
            onChange={(e) => setForm({ ...form, portionWeightG: Number(e.target.value) })}
          />
        </Field>
      </div>
      <Button onClick={handleSubmit} className="mt-6" disabled={mutation.isPending}>
        {mutation.isPending ? 'Сохраняем…' : 'Сохранить'}
      </Button>
    </div>
  );
};
