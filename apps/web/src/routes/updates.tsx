import { createFileRoute } from '@tanstack/react-router';
import { useAuth } from '@/auth';
import { Card, Page, PageHeader, StatusMessage } from '@/components/ui';
import { formatDate } from '@/lib/format';
import { updatesByStatus, type ProductUpdate } from '@/lib/product-updates';

export const Route = createFileRoute('/updates')({
  component: UpdatesPage,
});

function UpdatesPage() {
  const { isAdmin } = useAuth();
  const done = updatesByStatus('done');
  const next = updatesByStatus('next');

  if (!isAdmin) {
    return (
      <StatusMessage
        title="Недостаточно прав"
        description="Список изменений и улучшений видит только админ."
      />
    );
  }

  return (
    <Page>
      <PageHeader
        eyebrow="Админ"
        title="Изменения"
        description="Что уже сделано в планировщике и какие улучшения ещё впереди."
      />

      <section className="mb-10">
        <h2 className="mb-4 font-display text-2xl">Сделано</h2>
        <ul className="grid gap-3">
          {done.map((item) => (
            <li key={item.id}>
              <UpdateCard item={item} />
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2 className="mb-4 font-display text-2xl">Дальше</h2>
        <ul className="grid gap-3">
          {next.map((item) => (
            <li key={item.id}>
              <UpdateCard item={item} />
            </li>
          ))}
        </ul>
      </section>
    </Page>
  );
}

function UpdateCard({ item }: { item: ProductUpdate }) {
  return (
    <Card>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="font-display text-xl">{item.title}</h3>
        {item.date ? (
          <p className="text-sm text-muted">{formatDate(`${item.date}T12:00:00.000Z`)}</p>
        ) : (
          <p className="text-sm text-muted">Впереди</p>
        )}
      </div>
      <p className="mt-2 text-sm text-muted">{item.summary}</p>
      <ul className="mt-3 list-disc space-y-1 pl-5 text-sm">
        {item.items.map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ul>
    </Card>
  );
}
