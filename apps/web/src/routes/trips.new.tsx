import { useState } from 'react';
import { createFileRoute } from '@tanstack/react-router';
import { useCreateTrip } from '@/api/use-create-trip.hook';
import { BackLink, Button, Card, Field, Page, PageHeader } from '@/components/ui';
import { RequireAuth } from '@/components/require-auth';

export const Route = createFileRoute('/trips/new')({
  component: TripsNewPage,
});

function TripsNewPage() {
  return (
    <RequireAuth>
      <Page>
        <BackLink to="/">К выезду</BackLink>
        <PageHeader
          title="Новый выезд"
          description="Укажите даты и число людей. На каждый день появится план, закупка сложится на весь выезд."
        />
        <Card className="max-w-2xl">
          <TripForm />
        </Card>
      </Page>
    </RequireAuth>
  );
}

function TripForm() {
  const mutation = useCreateTrip();
  const [form, setForm] = useState({
    name: '',
    startDate: '',
    days: '4',
    servings: '15',
  });
  const days = Number(form.days);
  const servings = Number(form.servings);

  return (
    <div>
      <Field label="Название">
        <input
          className="field"
          type="text"
          value={form.name}
          onChange={(event) => setForm({ ...form, name: event.target.value })}
        />
      </Field>
      <Field label="Первый день">
        <input
          className="field"
          type="date"
          value={form.startDate}
          onChange={(event) => setForm({ ...form, startDate: event.target.value })}
        />
      </Field>
      <Field label="Дней" hint="От 1 до 14. На каждый день создаётся свой план меню.">
        <input
          className="field"
          type="number"
          min={1}
          max={14}
          step={1}
          value={form.days}
          onChange={(event) => setForm({ ...form, days: event.target.value })}
        />
      </Field>
      <Field label="Порций" hint="Сколько человек будет есть. Это число попадёт в каждый день.">
        <input
          className="field"
          type="number"
          min={1}
          step={1}
          value={form.servings}
          onChange={(event) => setForm({ ...form, servings: event.target.value })}
        />
      </Field>
      {mutation.isError ? (
        <p className="mt-3 text-sm text-clay-600">
          {(mutation.error as Error)?.message || 'Не удалось сохранить'}
        </p>
      ) : null}
      <Button
        onClick={() =>
          mutation.mutate({
            name: form.name,
            startDate: form.startDate,
            days,
            servings,
          })
        }
        className="mt-6"
        disabled={
          !form.name.trim() ||
          !form.startDate ||
          days < 1 ||
          days > 14 ||
          servings < 1 ||
          mutation.isPending
        }
      >
        {mutation.isPending ? 'Сохраняем…' : 'Создать выезд'}
      </Button>
    </div>
  );
}
