import { useState } from 'react';
import { useCreateOrUpdateMenuPlan } from '@/api/use-create-or-update-menu-plan.hook';
import { MutationType } from '@/api/types';
import { Button, Field } from '@/components/ui';
import { toDateInputValue } from '@/lib/format';

export const FormMenuPlan = ({
  type = MutationType.CREATE,
  menuPlanId = 0,
  name = '',
  date = '',
}: {
  type: MutationType;
  menuPlanId?: number;
  name?: string;
  date?: string;
}) => {
  const mutation = useCreateOrUpdateMenuPlan(type, menuPlanId);
  const [form, setForm] = useState({
    name: name,
    date: date ? toDateInputValue(date) : '',
  });

  function handleSubmit() {
    mutation.mutate({
      name: form.name,
      date: form.date,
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
      <Field label="Дата">
        <input
          className="field"
          type="date"
          value={form.date}
          onChange={(e) => setForm({ ...form, date: e.target.value })}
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
        disabled={!form.name.trim() || !form.date || mutation.isPending}
      >
        {mutation.isPending ? 'Сохраняем…' : 'Сохранить'}
      </Button>
    </div>
  );
};
