import { createFileRoute, Link } from '@tanstack/react-router';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/api/client';
import { MenuPlan } from '@/api/types';
import { useTrip } from '@/api/use-trips.hook';
import { useAuth } from '@/auth';
import { DEFAULT_SETTINGS, useSettings } from '@/api/use-settings.hook';
import { mealLabels } from '@/lib/meal-labels';
import {
  BackLink,
  Button,
  Card,
  EmptyState,
  Page,
  PageHeader,
  StatusMessage,
  buttonClass,
} from '@/components/ui';
import { formatDate, pluralize, toDateInputValue } from '@/lib/format';
import { incompletePlanRecipes } from '@/lib/recipe-completeness';
import { tripDayCount } from '@/lib/trip-dates';

export const Route = createFileRoute('/trips/$tripId')({
  component: TripPage,
});

function TripPage() {
  const { tripId } = Route.useParams();
  const tripQuery = useTrip(Number(tripId));
  const { canWrite } = useAuth();
  const settings = useSettings().data ?? DEFAULT_SETTINGS;
  const labels = mealLabels(settings);
  const queryClient = useQueryClient();
  const deleteMutation = useMutation({
    mutationFn: () => api.delete(`/trips/${tripId}`),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['trips'] });
      await queryClient.invalidateQueries({ queryKey: ['menu-plans'] });
      window.location.assign('/');
    },
  });

  if (tripQuery.isLoading) {
    return <StatusMessage title="Загружаем выезд…" />;
  }

  if (tripQuery.error || !tripQuery.data) {
    return (
      <StatusMessage
        title="Не удалось загрузить выезд"
        description={tripQuery.error?.message}
      />
    );
  }

  const trip = tripQuery.data;
  const days = tripDayCount(trip.startDate, trip.endDate);
  const incompleteRecipes = incompletePlanRecipes(
    trip.plans.flatMap((plan) => plan.items.map((item) => item.recipe)),
  );

  return (
    <Page>
      <BackLink to="/">К выезду</BackLink>
      <PageHeader
        eyebrow="Выезд"
        title={trip.name}
        description={`${formatDate(trip.startDate)} — ${formatDate(trip.endDate)} · ${days} ${pluralize(days, 'день', 'дня', 'дней')} · ${trip.servings} ${pluralize(trip.servings, 'человек', 'человека', 'человек')}`}
        actions={
          <>
            <Link to="/shopping" search={{ tripId: trip.id }} className={buttonClass()}>
              Закупка выезда
            </Link>
            {canWrite ? (
              <Button
                variant="secondary"
                onClick={() => {
                  if (window.confirm('Удалить выезд и планы его дней?')) {
                    deleteMutation.mutate();
                  }
                }}
              >
                Удалить
              </Button>
            ) : null}
          </>
        }
      />

      {incompleteRecipes.length > 0 ? (
        <p className="mb-4 rounded-2xl border border-line bg-clay-50 px-4 py-3 text-sm text-clay-600">
          В планах выезда не хватает веса у рецептов: {incompleteRecipes.join(', ')}.{' '}
          <Link to="/quality" className="font-semibold underline">
            Открыть проверку
          </Link>
        </p>
      ) : null}

      {trip.plans.length === 0 ? (
        <EmptyState title="У выезда нет дней" description="Создайте выезд заново." />
      ) : (
        <div className="grid gap-3 lg:grid-cols-2">
          {trip.plans.map((plan) => (
            <TripDayCard key={plan.id} plan={plan} labels={labels} />
          ))}
        </div>
      )}
    </Page>
  );
}

function TripDayCard({
  plan,
  labels,
}: {
  plan: MenuPlan;
  labels: Record<string, string>;
}) {
  const date = toDateInputValue(plan.date);
  return (
    <Card>
      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-clay-500">
        {formatDate(`${date}T12:00:00.000Z`)}
      </p>
      <Link
        to="/menu-plans/$menuPlanId"
        params={{ menuPlanId: String(plan.id) }}
        className="mt-1 block font-display text-2xl hover:text-forest-700"
      >
        {plan.name}
      </Link>
      <p className="mt-2 text-sm text-muted">
        {plan.defaultServings ?? 1}{' '}
        {pluralize(plan.defaultServings ?? 1, 'порция', 'порции', 'порций')}
        {' · '}
        {plan.items.length} {pluralize(plan.items.length, 'блюдо', 'блюда', 'блюд')}
      </p>
      {plan.items.length === 0 ? (
        <p className="mt-4 text-sm text-muted">Блюд пока нет. Откройте день и добавьте обед или ужин.</p>
      ) : (
        <ul className="mt-4 space-y-1 text-sm text-muted">
          {plan.items.map((item) => (
            <li key={item.id}>
              {item.mealType ? `${labels[item.mealType]} · ` : ''}
              {item.recipe?.name ?? `Рецепт ${item.recipeId}`}
              {` · ${item.servings} порц.`}
            </li>
          ))}
        </ul>
      )}
      <Link
        to="/menu-plans/$menuPlanId"
        params={{ menuPlanId: String(plan.id) }}
        className={buttonClass({ variant: 'secondary', className: 'mt-4' })}
      >
        Открыть день
      </Link>
    </Card>
  );
}
