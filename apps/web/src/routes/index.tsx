import { useEffect, useMemo, useState } from 'react';
import { createFileRoute, Link } from '@tanstack/react-router';
import { useIngredients } from '@/api/use-ingredients.hook';
import { useMenuPlans } from '@/api/use-menu-plans.hook';
import { useRecipes } from '@/api/use-recipes.hook';
import { useTrips } from '@/api/use-trips.hook';
import { MenuPlan, Trip } from '@/api/types';
import { DEFAULT_SETTINGS, useSettings } from '@/api/use-settings.hook';
import { mealLabels } from '@/lib/meal-labels';
import {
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
import {
  defaultShoppingWeekDate,
  shiftDateInput,
  weekDays,
  weekdayLabels,
  weekRange,
} from '@/lib/week-range';
import { useAuth } from '@/auth';
import { pickCurrentTrip, tripDayCount } from '@/lib/trip-dates';

export const Route = createFileRoute('/')({
  validateSearch: (search: Record<string, unknown>): { week?: boolean } => ({
    week: search.week === true || search.week === '1' || search.week === 1 ? true : undefined,
  }),
  component: MainPage,
});

function todayInputValue() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function MainPage() {
  const { week } = Route.useSearch();
  const plansQuery = useMenuPlans();
  const tripsQuery = useTrips();
  const recipes = useRecipes();
  const ingredients = useIngredients();
  const { canWrite } = useAuth();
  const settings = useSettings().data ?? DEFAULT_SETTINGS;
  const labels = mealLabels(settings);
  const weekStartsOn = settings.weekStartsOn;
  const [weekDate, setWeekDate] = useState(todayInputValue());
  const [weekDateReady, setWeekDateReady] = useState(false);

  const plans = (plansQuery.data ?? []) as MenuPlan[];
  const today = todayInputValue();
  const range = weekRange(weekDate, weekStartsOn);
  const days = weekDays(range.from);
  const dayLabels = weekdayLabels(weekStartsOn);

  useEffect(() => {
    if (weekDateReady || !plansQuery.isSuccess) {
      return;
    }

    setWeekDate(
      defaultShoppingWeekDate(
        plans.map((plan) => plan.date),
        todayInputValue(),
        weekStartsOn,
      ),
    );
    setWeekDateReady(true);
  }, [plans, plansQuery.isSuccess, weekDateReady]);

  const weekPlans = useMemo(
    () =>
      plans.filter((plan) => {
        const date = toDateInputValue(plan.date);
        return date >= range.from && date <= range.to;
      }),
    [plans, range.from, range.to],
  );

  const incompleteRecipes = incompletePlanRecipes(
    weekPlans.flatMap((plan) => plan.items.map((item) => item.recipe)),
  );
  const currentWeek = weekRange(today, weekStartsOn);
  const showingFallbackWeek =
    weekDateReady &&
    (range.from !== currentWeek.from || range.to !== currentWeek.to) &&
    weekPlans.length > 0;

  const currentTrip = pickCurrentTrip((tripsQuery.data ?? []) as Trip[], today);

  if (plansQuery.isLoading || tripsQuery.isLoading) {
    return <StatusMessage title="Загружаем кухню…" />;
  }

  if (tripsQuery.error) {
    return (
      <StatusMessage title="Не удалось загрузить выезд" description={tripsQuery.error.message} />
    );
  }

  if (currentTrip && !week) {
    return <TripHome trip={currentTrip} canWrite={canWrite} labels={labels} />;
  }

  if (plansQuery.error) {
    return (
      <StatusMessage title="Не удалось загрузить планы" description={plansQuery.error.message} />
    );
  }

  return (
    <Page>
      <PageHeader
        eyebrow="Рабочая неделя"
        title="Кухня на неделю"
        description="Планы по дням, закупка и блюда на неделю."
        actions={
          <>
            <Link to="/shopping" className={buttonClass()}>
              Закупка недели
            </Link>
            {canWrite ? (
              <>
                <Link to="/trips/new" className={buttonClass({ variant: 'secondary' })}>
                  Новый выезд
                </Link>
                <Link to="/menu-plans/new" className={buttonClass({ variant: 'secondary' })}>
                  Новый план
                </Link>
              </>
            ) : null}
          </>
        }
      />

      <div className="mb-6 flex flex-wrap items-center gap-2">
        <Button
          type="button"
          variant="secondary"
          onClick={() => {
            setWeekDateReady(true);
            setWeekDate(shiftDateInput(range.from, -7));
          }}
        >
          Предыдущая
        </Button>
        <Button
          type="button"
          variant="secondary"
          onClick={() => {
            setWeekDateReady(true);
            setWeekDate(today);
          }}
        >
          Эта неделя
        </Button>
        <Button
          type="button"
          variant="secondary"
          onClick={() => {
            setWeekDateReady(true);
            setWeekDate(shiftDateInput(range.from, 7));
          }}
        >
          Следующая
        </Button>
        <p className="text-sm text-muted">
          {formatDate(`${range.from}T12:00:00.000Z`)} — {formatDate(`${range.to}T12:00:00.000Z`)}
          {' · '}
          {weekPlans.length} {pluralize(weekPlans.length, 'план', 'плана', 'планов')}
        </p>
      </div>

      {showingFallbackWeek ? (
        <p className="mb-4 text-sm text-muted">
          На текущей неделе планов нет, показана неделя последнего плана.
        </p>
      ) : null}

      {incompleteRecipes.length > 0 ? (
        <p className="mb-4 rounded-2xl border border-line bg-clay-50 px-4 py-3 text-sm text-clay-600">
          В планах недели не хватает веса у рецептов: {incompleteRecipes.join(', ')}.{' '}
          <Link to="/quality" className="font-semibold underline">
            Открыть проверку
          </Link>
        </p>
      ) : null}

      {weekPlans.length === 0 ? (
        <EmptyState
          title="На этой неделе планов нет"
          description="Создайте план на нужный день или откройте другую неделю."
          action={
            canWrite ? (
              <Link to="/menu-plans/new" className={buttonClass()}>
                Создать план
              </Link>
            ) : null
          }
        />
      ) : (
        <div className="grid gap-3 lg:grid-cols-7">
          {days.map((date, index) => {
            const dayPlans = weekPlans.filter((plan) => toDateInputValue(plan.date) === date);
            const isToday = date === today;
            return (
              <Card
                key={date}
                className={`h-full ${dayPlans.length === 0 ? 'hidden lg:block' : ''} ${isToday ? 'border-forest-500 ring-2 ring-forest-100' : ''}`}
              >
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-clay-500">
                  {dayLabels[index]}
                </p>
                <p className="mt-1 font-display text-xl">{formatDate(`${date}T12:00:00.000Z`)}</p>
                {dayPlans.length === 0 ? (
                  <p className="mt-4 text-sm text-muted">Нет плана</p>
                ) : (
                  <ul className="mt-4 space-y-3">
                    {dayPlans.map((plan) => (
                      <li key={plan.id}>
                        <Link
                          to="/menu-plans/$menuPlanId"
                          params={{ menuPlanId: String(plan.id) }}
                          className="font-semibold hover:text-forest-700"
                        >
                          {plan.name}
                        </Link>
                        <p className="mt-1 text-sm text-muted">
                          {plan.items.length}{' '}
                          {pluralize(plan.items.length, 'блюдо', 'блюда', 'блюд')}
                        </p>
                        <ul className="mt-2 space-y-1 text-sm text-muted">
                          {plan.items.slice(0, 4).map((item) => (
                            <li key={item.id}>
                              {item.mealType ? `${labels[item.mealType]} · ` : ''}
                              {item.recipe?.name ?? `Рецепт ${item.recipeId}`}
                            </li>
                          ))}
                          {plan.items.length > 4 ? <li>ещё {plan.items.length - 4}</li> : null}
                        </ul>
                      </li>
                    ))}
                  </ul>
                )}
              </Card>
            );
          })}
        </div>
      )}

      <div className="mt-8 hidden gap-3 sm:grid sm:grid-cols-3">
        <CatalogLink
          to="/menu-plans"
          title="Планы"
          meta={`${plans.length} ${pluralize(plans.length, 'план', 'плана', 'планов')}`}
        />
        <CatalogLink
          to="/recipes"
          title="Рецепты"
          meta={
            recipes.isLoading
              ? 'Загрузка…'
              : `${recipes.data?.length ?? 0} ${pluralize(recipes.data?.length ?? 0, 'рецепт', 'рецепта', 'рецептов')}`
          }
        />
        <CatalogLink
          to="/ingredients"
          title="Ингредиенты"
          meta={
            ingredients.isLoading
              ? 'Загрузка…'
              : `${ingredients.data?.length ?? 0} ${pluralize(ingredients.data?.length ?? 0, 'продукт', 'продукта', 'продуктов')}`
          }
        />
      </div>
    </Page>
  );
}

function TripHome({
  trip,
  canWrite,
  labels,
}: {
  trip: Trip;
  canWrite: boolean;
  labels: Record<string, string>;
}) {
  const days = tripDayCount(trip.startDate, trip.endDate);
  const incompleteRecipes = incompletePlanRecipes(
    trip.plans.flatMap((plan) => plan.items.map((item) => item.recipe)),
  );

  return (
    <Page>
      <PageHeader
        eyebrow="Выезд"
        title={trip.name}
        description={`${formatDate(trip.startDate)} — ${formatDate(trip.endDate)}. ${days} ${pluralize(days, 'день', 'дня', 'дней')}, ${trip.servings} ${pluralize(trip.servings, 'человек', 'человека', 'человек')}.`}
        actions={
          <>
            <Link to="/shopping" search={{ tripId: trip.id }} className={buttonClass()}>
              Закупка выезда
            </Link>
            <Link
              to="/trips/$tripId"
              params={{ tripId: String(trip.id) }}
              className={buttonClass({ variant: 'secondary' })}
            >
              Дни выезда
            </Link>
            {canWrite ? (
              <Link to="/trips/new" className={buttonClass({ variant: 'secondary' })}>
                Новый выезд
              </Link>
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

      <div className="grid gap-3 lg:grid-cols-2">
        {trip.plans.map((plan) => (
          <Card key={plan.id}>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-clay-500">
              {formatDate(`${toDateInputValue(plan.date)}T12:00:00.000Z`)}
            </p>
            <Link
              to="/menu-plans/$menuPlanId"
              params={{ menuPlanId: String(plan.id) }}
              className="mt-1 block font-display text-2xl hover:text-forest-700"
            >
              {plan.name}
            </Link>
            <p className="mt-2 text-sm text-muted">
              {plan.items.length} {pluralize(plan.items.length, 'блюдо', 'блюда', 'блюд')}
            </p>
            {plan.items.length === 0 ? (
              <p className="mt-3 text-sm text-muted">Пока пусто. Откройте день и добавьте блюда.</p>
            ) : (
              <ul className="mt-3 space-y-1 text-sm text-muted">
                {plan.items.slice(0, 6).map((item) => (
                  <li key={item.id}>
                    {item.mealType ? `${labels[item.mealType]} · ` : ''}
                    {item.recipe?.name ?? `Рецепт ${item.recipeId}`}
                  </li>
                ))}
              </ul>
            )}
          </Card>
        ))}
      </div>

      <p className="mt-6 text-sm text-muted">
        <Link to="/" search={{ week: true }} className="font-semibold underline">
          Показать неделю кухни
        </Link>
      </p>
    </Page>
  );
}

function CatalogLink({
  to,
  title,
  meta,
}: {
  to: '/menu-plans' | '/recipes' | '/ingredients';
  title: string;
  meta: string;
}) {
  return (
    <Link to={to} className="rounded-3xl border border-line bg-cream p-5 shadow-card">
      <p className="font-display text-2xl">{title}</p>
      <p className="mt-2 text-sm text-muted">{meta}</p>
    </Link>
  );
}
