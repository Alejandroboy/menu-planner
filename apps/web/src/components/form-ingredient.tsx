import { useCreateOrUpdateIngredient } from '@/api/use-create-or-update-ingredient';
import { Button, Field } from '@/components/ui';
import { useState } from 'react';

export const FormIngredient = ({
  type = 'create',
  ingredientId = 0,
  name = '',
  unitId = 1,
  gramsPerUnit = 0,
  lossCold = 0,
  lossFry = 0,
  lossBoil = 0,
  lossBake = 0,
}: {
  type: string;
  ingredientId?: number;
  name?: string;
  unitId?: number;
  gramsPerUnit?: number;
  lossCold?: number;
  lossFry?: number;
  lossBoil?: number;
  lossBake?: number;
}) => {
  const mutation = useCreateOrUpdateIngredient(type, ingredientId);

  const [form, setForm] = useState({
    name: name,
    unitId: unitId,
    gramsPerUnit: gramsPerUnit,
    lossCold: lossCold,
    lossFry: lossFry,
    lossBoil: lossBoil,
    lossBake: lossBake,
  });

  function handleSubmit() {
    mutation.mutate({
      name: form.name,
      unitId: form.unitId,
      gramsPerUnit: form.gramsPerUnit,
      lossCold: form.lossCold,
      lossFry: form.lossFry,
      lossBoil: form.lossBoil,
      lossBake: form.lossBake,
    });
  }

  return (
    <div>
      <Field label="Название">
        <input
          className="field"
          type="text"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
        />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Единица">
          <select
            value={form.unitId}
            className="field"
            onChange={(e) => setForm({ ...form, unitId: Number(e.target.value) })}
          >
            <option value="1">гр.</option>
            <option value="2">кг.</option>
            <option value="3">шт.</option>
            <option value="4">л.</option>
          </select>
        </Field>
        <Field label="Грамм на единицу">
          <input
            className="field"
            type="number"
            value={form.gramsPerUnit}
            onChange={(e) => setForm({ ...form, gramsPerUnit: Number(e.target.value) })}
          />
        </Field>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Выход после холодной обработки" hint="Коэффициент, например 0.84">
          <input
            className="field"
            type="number"
            step="0.01"
            min="0"
            value={form.lossCold}
            onChange={(e) => setForm({ ...form, lossCold: Number(e.target.value) })}
          />
        </Field>
        <Field label="Выход после жарки">
          <input
            className="field"
            type="number"
            step="0.01"
            min="0"
            value={form.lossFry}
            onChange={(e) => setForm({ ...form, lossFry: Number(e.target.value) })}
          />
        </Field>
        <Field label="Выход после варки">
          <input
            className="field"
            type="number"
            step="0.01"
            min="0"
            value={form.lossBoil}
            onChange={(e) => setForm({ ...form, lossBoil: Number(e.target.value) })}
          />
        </Field>
        <Field label="Выход после запекания">
          <input
            className="field"
            type="number"
            step="0.01"
            min="0"
            value={form.lossBake}
            onChange={(e) => setForm({ ...form, lossBake: Number(e.target.value) })}
          />
        </Field>
      </div>
      {mutation.isError ? (
        <p className="mt-3 text-sm text-clay-600">
          {(mutation.error as Error)?.message || 'Не удалось сохранить'}
        </p>
      ) : null}
      <Button
        onClick={handleSubmit}
        className="mt-6"
        disabled={!form.name.trim() || mutation.isPending}
      >
        {mutation.isPending ? 'Сохраняем…' : type === 'create' ? 'Создать' : 'Обновить'}
      </Button>
    </div>
  );
};
