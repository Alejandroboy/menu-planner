import { FormEvent, useState } from 'react';
import { createFileRoute } from '@tanstack/react-router';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/api/client';
import { useProcessingTypes } from '@/api/use-processing-types.hook';
import { useSuppliers } from '@/api/use-suppliers.hook';
import { useUnits } from '@/api/use-units.hook';
import { YieldKind } from '@/api/types';
import { useAuth } from '@/auth';
import { Button, Card, Field, InlineError, Page, PageHeader, StatusMessage } from '@/components/ui';

export const Route = createFileRoute('/catalog')({
  component: CatalogAdminPage,
});

const yieldLabels: Record<YieldKind, string> = {
  NONE: 'Без тепловой убыли',
  BOIL: 'Как варка',
  FRY: 'Как жарка',
  BAKE: 'Как запекание',
};

function CatalogAdminPage() {
  const { isAdmin } = useAuth();
  const unitsQuery = useUnits();
  const processingQuery = useProcessingTypes();
  const suppliersQuery = useSuppliers();

  if (!isAdmin) {
    return <StatusMessage title="Недостаточно прав" description="Справочники меняет только админ." />;
  }

  if (unitsQuery.isLoading || processingQuery.isLoading || suppliersQuery.isLoading) {
    return <StatusMessage title="Загружаем справочники…" />;
  }

  const error = unitsQuery.error ?? processingQuery.error ?? suppliersQuery.error;
  if (error) {
    return <StatusMessage title="Не удалось загрузить справочники" description={error.message} />;
  }

  return (
    <Page>
      <PageHeader
        eyebrow="Админ"
        title="Справочники"
        description="Единицы, обработки, поставщики и фасовки продуктов."
      />
      <div className="grid gap-6 lg:grid-cols-3">
        <UnitsCard />
        <ProcessingCard />
        <SuppliersCard />
      </div>
    </Page>
  );
}

function UnitsCard() {
  const queryClient = useQueryClient();
  const units = useUnits().data ?? [];
  const [name, setName] = useState('');
  const [gramsPerUnit, setGramsPerUnit] = useState('');
  const createMutation = useMutation({
    mutationFn: () =>
      api.post('/units', {
        name,
        gramsPerUnit: gramsPerUnit ? Number(gramsPerUnit) : null,
      }),
    onSuccess: async () => {
      setName('');
      setGramsPerUnit('');
      await queryClient.invalidateQueries({ queryKey: ['units'] });
    },
  });
  const deleteMutation = useMutation({
    mutationFn: (id: number) => api.delete(`/units/${id}`),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['units'] });
    },
  });

  function handleCreate(event: FormEvent) {
    event.preventDefault();
    createMutation.mutate();
  }

  return (
    <Card>
      <h2 className="font-display text-2xl">Единицы</h2>
      <form className="mt-4" onSubmit={handleCreate}>
        <Field label="Название">
          <input className="field" value={name} onChange={(event) => setName(event.target.value)} />
        </Field>
        <Field label="Грамм на единицу" hint="Можно оставить пустым, если вес задаётся у продукта.">
          <input
            className="field"
            type="number"
            min="0.001"
            step="0.001"
            value={gramsPerUnit}
            onChange={(event) => setGramsPerUnit(event.target.value)}
          />
        </Field>
        {createMutation.isError ? (
          <InlineError>{(createMutation.error as Error).message}</InlineError>
        ) : null}
        <Button type="submit" className="mt-3" disabled={!name.trim() || createMutation.isPending}>
          Добавить
        </Button>
      </form>
      {deleteMutation.isError ? (
        <InlineError>{(deleteMutation.error as Error).message}</InlineError>
      ) : null}
      <ul className="mt-4 space-y-2">
        {units.map((unit) => (
          <li key={unit.id} className="flex items-center justify-between gap-2 text-sm">
            <span>
              {unit.name}
              {unit.gramsPerUnit ? ` · ${unit.gramsPerUnit} г` : ''}
            </span>
            <Button variant="secondary" onClick={() => deleteMutation.mutate(unit.id)}>
              Удалить
            </Button>
          </li>
        ))}
      </ul>
    </Card>
  );
}

function ProcessingCard() {
  const queryClient = useQueryClient();
  const items = useProcessingTypes().data ?? [];
  const [name, setName] = useState('');
  const [yieldKind, setYieldKind] = useState<YieldKind>('NONE');
  const createMutation = useMutation({
    mutationFn: () => api.post('/processing-types', { name, yieldKind }),
    onSuccess: async () => {
      setName('');
      setYieldKind('NONE');
      await queryClient.invalidateQueries({ queryKey: ['processing-types'] });
    },
  });
  const deleteMutation = useMutation({
    mutationFn: (id: number) => api.delete(`/processing-types/${id}`),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['processing-types'] });
    },
  });

  return (
    <Card>
      <h2 className="font-display text-2xl">Обработки</h2>
      <form
        className="mt-4"
        onSubmit={(event) => {
          event.preventDefault();
          createMutation.mutate();
        }}
      >
        <Field label="Название">
          <input className="field" value={name} onChange={(event) => setName(event.target.value)} />
        </Field>
        <Field label="Выход считать как">
          <select
            className="field"
            value={yieldKind}
            onChange={(event) => setYieldKind(event.target.value as YieldKind)}
          >
            {Object.entries(yieldLabels).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </Field>
        {createMutation.isError ? (
          <InlineError>{(createMutation.error as Error).message}</InlineError>
        ) : null}
        <Button type="submit" className="mt-3" disabled={!name.trim() || createMutation.isPending}>
          Добавить
        </Button>
      </form>
      {deleteMutation.isError ? (
        <InlineError>{(deleteMutation.error as Error).message}</InlineError>
      ) : null}
      <ul className="mt-4 space-y-2">
        {items.map((item) => (
          <li key={item.id} className="flex items-center justify-between gap-2 text-sm">
            <span>
              {item.name} · {yieldLabels[item.yieldKind]}
            </span>
            <Button variant="secondary" onClick={() => deleteMutation.mutate(item.id)}>
              Удалить
            </Button>
          </li>
        ))}
      </ul>
    </Card>
  );
}

function SuppliersCard() {
  const queryClient = useQueryClient();
  const items = useSuppliers().data ?? [];
  const [name, setName] = useState('');
  const [note, setNote] = useState('');
  const createMutation = useMutation({
    mutationFn: () => api.post('/suppliers', { name, note }),
    onSuccess: async () => {
      setName('');
      setNote('');
      await queryClient.invalidateQueries({ queryKey: ['suppliers'] });
    },
  });
  const deleteMutation = useMutation({
    mutationFn: (id: number) => api.delete(`/suppliers/${id}`),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['suppliers'] });
      await queryClient.invalidateQueries({ queryKey: ['ingredients'] });
    },
  });

  return (
    <Card>
      <h2 className="font-display text-2xl">Поставщики</h2>
      <form
        className="mt-4"
        onSubmit={(event) => {
          event.preventDefault();
          createMutation.mutate();
        }}
      >
        <Field label="Название">
          <input className="field" value={name} onChange={(event) => setName(event.target.value)} />
        </Field>
        <Field label="Заметка">
          <input className="field" value={note} onChange={(event) => setNote(event.target.value)} />
        </Field>
        {createMutation.isError ? (
          <InlineError>{(createMutation.error as Error).message}</InlineError>
        ) : null}
        <Button type="submit" className="mt-3" disabled={!name.trim() || createMutation.isPending}>
          Добавить
        </Button>
      </form>
      {deleteMutation.isError ? (
        <InlineError>{(deleteMutation.error as Error).message}</InlineError>
      ) : null}
      <ul className="mt-4 space-y-2">
        {items.map((item) => (
          <li key={item.id} className="flex items-center justify-between gap-2 text-sm">
            <span>
              {item.name}
              {item._count ? ` · ${item._count.ingredients}` : ''}
            </span>
            <Button variant="secondary" onClick={() => deleteMutation.mutate(item.id)}>
              Удалить
            </Button>
          </li>
        ))}
      </ul>
    </Card>
  );
}
