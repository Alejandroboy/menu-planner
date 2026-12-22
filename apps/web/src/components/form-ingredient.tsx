import { useCreateOrUpdateIngredient } from '@/api/use-create-or-update-ingredient';
import { useUnits } from '@/api/use-units.hook';
import { useSuppliers } from '@/api/use-suppliers.hook';
import { Button, Field } from '@/components/ui';
import { useEffect, useState } from 'react';

function defaultGrams(unitId: number, units: Array<{ id: number; gramsPerUnit: number | null }>) {
  const unit = units.find((item) => item.id === unitId);
  return unit?.gramsPerUnit && unit.gramsPerUnit > 0 ? unit.gramsPerUnit : 1;
}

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
  supplierId = null,
  packName = '',
  packSize,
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
  supplierId?: number | null;
  packName?: string | null;
  packSize?: number | null;
}) => {
  const mutation = useCreateOrUpdateIngredient(type, ingredientId);
  const unitsQuery = useUnits();
  const suppliersQuery = useSuppliers();
  const units = unitsQuery.data ?? [];
  const suppliers = suppliersQuery.data ?? [];

  const [form, setForm] = useState({
    name: name,
    unitId: unitId,
    gramsPerUnit: gramsPerUnit ?? 1,
    lossCold: lossCold,
    lossFry: lossFry,
    lossBoil: lossBoil,
    lossBake: lossBake,
    supplierId: supplierId ?? '',
    packName: packName ?? '',
    packSize: packSize ?? '',
  });
  const [unitReady, setUnitReady] = useState(gramsPerUnit !== undefined);

  useEffect(() => {
    if (unitReady || units.length === 0) {
      return;
    }

    setForm((current) => ({
      ...current,
      unitId: current.unitId || units[0].id,
      gramsPerUnit: defaultGrams(current.unitId || units[0].id, units),
    }));
    setUnitReady(true);
  }, [unitReady, units]);

  const coefficientsValid =
    form.gramsPerUnit > 0 &&
    form.lossCold > 0 &&
    form.lossFry > 0 &&
    form.lossBoil > 0 &&
    form.lossBake > 0;
  const canSave = form.name.trim().length > 0 && coefficientsValid && units.length > 0;

  function handleSubmit() {
    mutation.mutate({
      name: form.name,
      unitId: form.unitId,
      gramsPerUnit: form.gramsPerUnit,
      lossCold: form.lossCold,
      lossFry: form.lossFry,
      lossBoil: form.lossBoil,
      lossBake: form.lossBake,
      supplierId: form.supplierId === '' ? null : Number(form.supplierId),
      packName: String(form.packName).trim() || null,
      packSize: form.packSize === '' ? null : Number(form.packSize),
    });
  }

  if (unitsQuery.isLoading) {
    return <p className="text-muted">Загружаем единицы…</p>;
  }

  if (unitsQuery.error) {
    return <p className="text-clay-600">{unitsQuery.error.message}</p>;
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
                  type === 'create' ? defaultGrams(nextUnitId, units) : form.gramsPerUnit,
              });
            }}
          >
            {units.map((unit) => (
              <option key={unit.id} value={unit.id}>
                {unit.name}
              </option>
            ))}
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
        <Field label="Поставщик">
          <select
            className="field"
            value={form.supplierId}
            onChange={(e) => setForm({ ...form, supplierId: e.target.value })}
          >
            <option value="">Не указан</option>
            {suppliers.map((supplier) => (
              <option key={supplier.id} value={supplier.id}>
                {supplier.name}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Фасовка" hint="Сколько единиц продукта в одной упаковке.">
          <input
            className="field"
            type="number"
            min="0.001"
            step="0.001"
            value={form.packSize}
            onChange={(e) => setForm({ ...form, packSize: e.target.value })}
          />
        </Field>
      </div>
      <Field label="Название фасовки" hint="Например упаковка или коробка.">
        <input
          className="field"
          value={form.packName}
          onChange={(e) => setForm({ ...form, packName: e.target.value })}
        />
      </Field>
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
