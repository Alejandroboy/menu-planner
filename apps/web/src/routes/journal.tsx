import { createFileRoute } from '@tanstack/react-router';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/api/client';
import { useAuth } from '@/auth';
import { Card, EmptyState, Page, PageHeader, StatusMessage } from '@/components/ui';

type AuditEvent = {
  id: number;
  username: string;
  action: string;
  path: string;
  createdAt: string;
};

export const Route = createFileRoute('/journal')({
  component: JournalPage,
});

function JournalPage() {
  const { isAdmin } = useAuth();
  const query = useQuery({
    queryKey: ['audit'],
    queryFn: () => api.get('/audit').then((response) => response.data as AuditEvent[]),
    enabled: isAdmin,
  });

  if (!isAdmin) {
    return <StatusMessage title="Недостаточно прав" description="Журнал видит только админ." />;
  }

  if (query.isLoading) {
    return <StatusMessage title="Загружаем журнал…" />;
  }

  if (query.error) {
    return <StatusMessage title="Не удалось загрузить журнал" description={query.error.message} />;
  }

  const events = query.data ?? [];

  return (
    <Page>
      <PageHeader
        eyebrow="Админ"
        title="Журнал"
        description="Кто менял каталог, планы и доступы."
      />
      {events.length === 0 ? (
        <EmptyState title="Пока пусто" description="Записи появятся после первых изменений." />
      ) : (
        <ul className="grid gap-3">
          {events.map((event) => (
            <li key={event.id}>
              <Card>
                <p className="font-semibold">
                  {event.username} · {event.action}
                </p>
                <p className="mt-1 text-sm text-muted">{event.path}</p>
                <p className="mt-1 text-xs text-muted">
                  {new Date(event.createdAt).toLocaleString('ru-RU')}
                </p>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </Page>
  );
}
