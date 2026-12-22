import { FormEvent, useEffect, useState } from 'react';
import { createFileRoute } from '@tanstack/react-router';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/api/client';
import { KitchenSettings } from '@/api/types';
import { DEFAULT_SETTINGS, useSettings } from '@/api/use-settings.hook';
import { useAuth } from '@/auth';
import { Button, Card, Field, InlineError, Page, PageHeader, StatusMessage } from '@/components/ui';

export const Route = createFileRoute('/settings')({
  component: SettingsPage,
});

const weekDays = [
  { value: 1, label: 'Понедельник' },
  { value: 0, label: 'Воскресенье' },
  { value: 6, label: 'Суббота' },
];

function SettingsPage() {
  const { isAdmin } = useAuth();
  const settingsQuery = useSettings();
  const queryClient = useQueryClient();
  const [form, setForm] = useState<KitchenSettings>(DEFAULT_SETTINGS);
  const [importMode, setImportMode] = useState<'merge' | 'replace'>('merge');
  const [importError, setImportError] = useState<string | null>(null);

  useEffect(() => {
    if (settingsQuery.data) {
      setForm(settingsQuery.data);
    }
  }, [settingsQuery.data]);

  const saveMutation = useMutation({
    mutationFn: () =>
      api.patch('/settings', {
        name: form.name,
        weekStartsOn: form.weekStartsOn,
        catalogPublic: form.catalogPublic,
        breakfastLabel: form.breakfastLabel,
        lunchLabel: form.lunchLabel,
        dinnerLabel: form.dinnerLabel,
        snackLabel: form.snackLabel,
        snackEnabled: form.snackEnabled,
      }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['settings'] });
    },
  });

  const importMutation = useMutation({
    mutationFn: (backup: unknown) => api.post('/backup', { backup, mode: importMode }),
    onSuccess: async () => {
      setImportError(null);
      await queryClient.invalidateQueries();
    },
    onError: (error: Error) => setImportError(error.message),
  });

  if (!isAdmin) {
    return <StatusMessage title="Недостаточно прав" description="Настройки кухни меняет только админ." />;
  }

  if (settingsQuery.isLoading) {
    return <StatusMessage title="Загружаем настройки…" />;
  }

  if (settingsQuery.error) {
    return <StatusMessage title="Не удалось загрузить настройки" description={settingsQuery.error.message} />;
  }

  function handleSave(event: FormEvent) {
    event.preventDefault();
    saveMutation.mutate();
  }

  async function downloadBackup() {
    const response = await api.get('/backup');
    const blob = new Blob([JSON.stringify(response.data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `menu-planner-backup-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
  }

  async function handleImport(file: File | undefined) {
    if (!file) return;
    try {
      const text = await file.text();
      const backup = JSON.parse(text) as unknown;
      if (importMode === 'replace' && !confirm('Заменить каталог данными из файла?')) {
        return;
      }
      importMutation.mutate(backup);
    } catch {
      setImportError('Файл должен быть JSON резервной копией.');
    }
  }

  return (
    <Page>
      <PageHeader
        eyebrow="Админ"
        title="Настройки кухни"
        description="Название, неделя, публичность каталога и резервная копия без SSH."
      />

      <Card className="mb-6 max-w-2xl">
        <form onSubmit={handleSave}>
          <Field label="Название кухни">
            <input
              className="field"
              value={form.name}
              onChange={(event) => setForm({ ...form, name: event.target.value })}
            />
          </Field>
          <Field label="Первый день недели">
            <select
              className="field"
              value={form.weekStartsOn}
              onChange={(event) => setForm({ ...form, weekStartsOn: Number(event.target.value) })}
            >
              {weekDays.map((day) => (
                <option key={day.value} value={day.value}>
                  {day.label}
                </option>
              ))}
            </select>
          </Field>
          <label className="mb-4 flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={form.catalogPublic}
              onChange={(event) => setForm({ ...form, catalogPublic: event.target.checked })}
            />
            Каталог можно смотреть без входа
          </label>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Завтрак">
              <input
                className="field"
                value={form.breakfastLabel}
                onChange={(event) => setForm({ ...form, breakfastLabel: event.target.value })}
              />
            </Field>
            <Field label="Обед">
              <input
                className="field"
                value={form.lunchLabel}
                onChange={(event) => setForm({ ...form, lunchLabel: event.target.value })}
              />
            </Field>
            <Field label="Ужин">
              <input
                className="field"
                value={form.dinnerLabel}
                onChange={(event) => setForm({ ...form, dinnerLabel: event.target.value })}
              />
            </Field>
            <Field label="Перекус">
              <input
                className="field"
                value={form.snackLabel}
                onChange={(event) => setForm({ ...form, snackLabel: event.target.value })}
              />
            </Field>
          </div>
          <label className="mb-4 flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={form.snackEnabled}
              onChange={(event) => setForm({ ...form, snackEnabled: event.target.checked })}
            />
            Показывать перекус в плане
          </label>
          {saveMutation.isError ? (
            <InlineError>{(saveMutation.error as Error).message}</InlineError>
          ) : null}
          <Button type="submit" disabled={saveMutation.isPending}>
            Сохранить
          </Button>
        </form>
      </Card>

      <Card className="max-w-2xl">
        <h2 className="font-display text-2xl">Резервная копия</h2>
        <p className="mt-2 text-sm text-muted">
          Скачайте JSON каталога или загрузите его обратно. Людей и пароли копия не содержит.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Button variant="secondary" onClick={() => void downloadBackup()}>
            Скачать копию
          </Button>
        </div>
        <Field label="Как загружать">
          <select
            className="field"
            value={importMode}
            onChange={(event) => setImportMode(event.target.value as 'merge' | 'replace')}
          >
            <option value="merge">Обновить совпадающие записи</option>
            <option value="replace">Заменить каталог целиком</option>
          </select>
        </Field>
        <input
          className="mt-3 block text-sm"
          type="file"
          accept="application/json"
          onChange={(event) => void handleImport(event.target.files?.[0])}
        />
        {importError ? <InlineError>{importError}</InlineError> : null}
        {importMutation.isSuccess ? <p className="mt-3 text-sm text-forest-700">Каталог загружен.</p> : null}
      </Card>
    </Page>
  );
}
