import { MutationType } from '@/api/types';
import { useCreateOrUpdateRecipe } from '@/api/use-create-or-update-recipe.hook';
import { Button, Field } from '@/components/ui';
import { useState } from 'react';

export const FormRecipe = ({
  type,
  recipeId,
  name = '',
  portionWeightG = 0,
  defaultServings = 1,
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
    defaultServings: defaultServings > 0 ? defaultServings : 1,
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

  const canSave = form.name.trim().length > 0 && form.defaultServings >= 1 && form.portionWeightG >= 0;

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
          hint="Для карточки рецепта. В план сначала подставляются порции самого плана."
        >
          <input
            className="field"
            type="number"
            min={1}
            step={1}
            placeholder="Количество"
            value={form.defaultServings}
            onChange={(e) => setForm({ ...form, defaultServings: Number(e.target.value) })}
          />
        </Field>
        <Field label="Вес порции, г">
          <input
            className="field"
            type="number"
            min={0}
            step={1}
            placeholder="Вес в г"
            value={form.portionWeightG}
            onChange={(e) => setForm({ ...form, portionWeightG: Number(e.target.value) })}
          />
        </Field>
      </div>
      {mutation.isError ? (
        <p className="mt-3 text-sm text-clay-600">
          {(mutation.error as Error)?.message || 'Не удалось сохранить'}
        </p>
      ) : null}
      <Button onClick={handleSubmit} className="mt-6" disabled={!canSave || mutation.isPending}>
        {mutation.isPending ? 'Сохраняем…' : 'Сохранить'}
      </Button>
    </div>
  );
};
