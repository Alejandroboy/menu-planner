import { useCreateOrUpdateIngredient } from '@/api/use-create-or-update-ingredient';
import { Button, Field } from '@/components/ui';
import { useState } from 'react';

const UNIT_GRAMS: Record<number, number> = {
  1: 1,
  2: 1000,
  4: 1000,
};

export const FormIngredient = ({
  type = 'create',
  ingredientId = 0,
  name = '',
  unitId = 1,
  gramsPerUnit,
  lossCold = 1,
  lossFry = 1,
  lossBoil = 1,
  lossBake = 1,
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
    gramsPerUnit: gramsPerUnit ?? UNIT_GRAMS[unitId] ?? 1,
    lossCold: lossCold,
    lossFry: lossFry,
    lossBoil: lossBoil,
    lossBake: lossBake,
  });

  const coefficientsValid =
    form.gramsPerUnit > 0 &&
    form.lossCold > 0 &&
    form.lossFry > 0 &&
    form.lossBoil > 0 &&
    form.lossBake > 0;
  const canSave = form.name.trim().length > 0 && coefficientsValid;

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
            onChange={(e) => {
              const nextUnitId = Number(e.target.value);
              setForm({
                ...form,
                unitId: nextUnitId,
                gramsPerUnit:
                  type === 'create'
                    ? (UNIT_GRAMS[nextUnitId] ?? form.gramsPerUnit)
                    : form.gramsPerUnit,
              });
            }}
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
            min="0.01"
            step="0.01"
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
            min="0.01"
            value={form.lossCold}
            onChange={(e) => setForm({ ...form, lossCold: Number(e.target.value) })}
          />
        </Field>
        <Field label="Выход после жарки">
          <input
            className="field"
            type="number"
            step="0.01"
            min="0.01"
            value={form.lossFry}
            onChange={(e) => setForm({ ...form, lossFry: Number(e.target.value) })}
          />
        </Field>
        <Field label="Выход после варки">
          <input
            className="field"
            type="number"
            step="0.01"
            min="0.01"
            value={form.lossBoil}
            onChange={(e) => setForm({ ...form, lossBoil: Number(e.target.value) })}
          />
        </Field>
        <Field label="Выход после запекания">
          <input
            className="field"
            type="number"
            step="0.01"
            min="0.01"
            value={form.lossBake}
            onChange={(e) => setForm({ ...form, lossBake: Number(e.target.value) })}
          />
        </Field>
      </div>
      {!coefficientsValid ? (
        <p className="mt-3 text-sm text-clay-600">
          Вес единицы и коэффициенты выхода должны быть больше нуля.
        </p>
      ) : null}
      {mutation.isError ? (
        <p className="mt-3 text-sm text-clay-600">
          {(mutation.error as Error)?.message || 'Не удалось сохранить'}
        </p>
      ) : null}
      <Button onClick={handleSubmit} className="mt-6" disabled={!canSave || mutation.isPending}>
        {mutation.isPending ? 'Сохраняем…' : type === 'create' ? 'Создать' : 'Обновить'}
      </Button>
    </div>
  );
};
