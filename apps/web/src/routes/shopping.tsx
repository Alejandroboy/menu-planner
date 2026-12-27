import { useEffect, useMemo, useState } from 'react';
import { createFileRoute } from '@tanstack/react-router';
import { useMenuPlans } from '@/api/use-menu-plans.hook';
import { useTrips } from '@/api/use-trips.hook';
import { useCombinedShoppingList } from '@/api/use-combined-shopping-list.hook';
import { MenuPlan, ShoppingItem, Trip } from '@/api/types';
import { ShoppingList } from '@/components/shopping-list';
import { Button, Card, Field, Page, PageHeader, StatusMessage } from '@/components/ui';
import { formatDate, pluralize, toDateInputValue } from '@/lib/format';
import { incompletePlanRecipes } from '@/lib/recipe-completeness';
import { sortPlansByDateDesc } from '@/lib/plan-sort';
import { defaultShoppingWeekDate, weekRange } from '@/lib/week-range';
import { DEFAULT_SETTINGS, useSettings } from '@/api/use-settings.hook';
import { pickCurrentTrip } from '@/lib/trip-dates';

export const Route = createFileRoute('/shopping')({
  validateSearch: (search: Record<string, unknown>): { tripId?: number } => {
    const tripId = Number(search.tripId);
    return Number.isInteger(tripId) && tripId > 0 ? { tripId } : {};
  },
  component: ShoppingPage,
});

function todayInputValue() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function ShoppingPage() {
  const { tripId: tripIdSearch } = Route.useSearch();
  const plansQuery = useMenuPlans();
  const tripsQuery = useTrips();
  const settings = useSettings().data ?? DEFAULT_SETTINGS;
  const weekStartsOn = settings.weekStartsOn;
  const [mode, setMode] = useState<'plans' | 'week' | 'trip'>('week');
  const [modeReady, setModeReady] = useState(false);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [weekDate, setWeekDate] = useState(todayInputValue());
  const [weekDateReady, setWeekDateReady] = useState(false);
  const range = weekRange(weekDate, weekStartsOn);

  const plans = useMemo(
    () => sortPlansByDateDesc((plansQuery.data ?? []) as MenuPlan[]),
    [plansQuery.data],
  );
  const trips = (tripsQuery.data ?? []) as Trip[];
  const today = todayInputValue();
  const currentTrip =
    trips.find((trip) => trip.id === tripIdSearch) ?? pickCurrentTrip(trips, today);
  const currentWeek = weekRange(today, weekStartsOn);
  const currentWeekHasPlans = plans.some((plan) => {
    const date = toDateInputValue(plan.date);
    return date >= currentWeek.from && date <= currentWeek.to;
  });

  useEffect(() => {
    if (modeReady || !tripsQuery.isSuccess) {
      return;
    }

    if (currentTrip) {
      setMode('trip');
    }
    setModeReady(true);
  }, [currentTrip, modeReady, tripsQuery.isSuccess]);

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
  const selectedPlans =
    mode === 'trip'
      ? (currentTrip?.plans ?? [])
      : mode === 'week'
        ? weekPlans
        : plans.filter((plan) => selectedIds.includes(plan.id));

  const shopping = useCombinedShoppingList(
    mode === 'trip' && currentTrip
      ? { tripId: currentTrip.id }
      : mode === 'week'
        ? { from: range.from, to: range.to }
        : { planIds: selectedIds },
  );

  if (plansQuery.isLoading || tripsQuery.isLoading) {
    return <StatusMessage title="Загружаем планы…" />;
  }

  if (plansQuery.error) {
    return (
      <StatusMessage title="Не удалось загрузить планы" description={plansQuery.error.message} />
    );
  }

  if (tripsQuery.error) {
    return (
      <StatusMessage title="Не удалось загрузить выезд" description={tripsQuery.error.message} />
    );
  }

  const incompleteRecipes = incompletePlanRecipes(
    selectedPlans.flatMap((plan) => plan.items.map((item) => item.recipe)),
  );

  function togglePlan(id: number) {
    setSelectedIds((current) =>
      current.includes(id) ? current.filter((planId) => planId !== id) : [...current, id],
    );
  }

  const shoppingList =
    mode === 'plans' && selectedIds.length === 0 ? (
      <Card>
        <h2 className="font-display text-2xl">Список покупок</h2>
        <p className="mt-2 text-muted">Отметьте планы, чтобы сложить их закупку.</p>
      </Card>
    ) : (
      <ShoppingList
        items={(shopping.data ?? []) as ShoppingItem[]}
        isLoading={shopping.isLoading}
        error={shopping.error}
        planName={
          mode === 'trip' && currentTrip
            ? `Закупка выезда`
            : mode === 'week'
              ? `Закупка на неделю`
              : `Закупка по ${selectedPlans.length} ${pluralize(selectedPlans.length, 'плану', 'планам', 'планам')}`
        }
        planDate={
          mode === 'trip' && currentTrip
            ? `${currentTrip.name} · ${formatDate(currentTrip.startDate)} — ${formatDate(currentTrip.endDate)}`
            : mode === 'week'
              ? `${formatDate(`${range.from}T12:00:00.000Z`)} — ${formatDate(`${range.to}T12:00:00.000Z`)}`
              : selectedPlans.map((plan) => plan.name).join(', ')
        }
        incompleteRecipes={incompleteRecipes}
        emptyHint={
          mode === 'trip'
            ? 'В днях выезда пока нет блюд.'
            : mode === 'week'
              ? 'На этой неделе нет блюд для закупки.'
              : 'В выбранных планах пока нет блюд.'
        }
        checklistKey={
          mode === 'trip' && currentTrip
            ? `trip:${currentTrip.id}`
            : mode === 'week'
              ? `week:${range.from}:${range.to}`
              : `plans:${[...selectedIds].sort((a, b) => a - b).join(',')}`
        }
      />
    );

  return (
    <Page>
      <div className="print:hidden">
        <PageHeader
          eyebrow="Закупка"
          title="Сводный список покупок"
          description="Отметьте купленное в магазине. Список можно собрать за выезд, неделю или несколько планов."
        />
      </div>

      <div className="mb-5">{shoppingList}</div>

      <div className="print:hidden">
        <div className="mb-4 flex flex-wrap gap-2">
          {currentTrip ? (
            <Button
              type="button"
              variant={mode === 'trip' ? 'primary' : 'secondary'}
              onClick={() => setMode('trip')}
            >
              Выезд
            </Button>
          ) : null}
          <Button
            type="button"
            variant={mode === 'week' ? 'primary' : 'secondary'}
            onClick={() => setMode('week')}
          >
            Неделя
          </Button>
          <Button
            type="button"
            variant={mode === 'plans' ? 'primary' : 'secondary'}
            onClick={() => setMode('plans')}
          >
            Несколько планов
          </Button>
        </div>

        {mode === 'trip' && currentTrip ? (
          <Card className="max-w-xl p-4 sm:p-5">
            <p className="font-semibold">{currentTrip.name}</p>
            <p className="mt-2 text-sm text-muted">
              {formatDate(currentTrip.startDate)} — {formatDate(currentTrip.endDate)}
              {' · '}
              {currentTrip.plans.length}{' '}
              {pluralize(currentTrip.plans.length, 'день', 'дня', 'дней')}
            </p>
            <ul className="mt-3 space-y-1 text-sm">
              {currentTrip.plans.map((plan) => (
                <li key={plan.id}>
                  {plan.name} · {formatDate(plan.date)}
                </li>
              ))}
            </ul>
          </Card>
        ) : mode === 'week' ? (
          <Card className="max-w-xl p-4 sm:p-5">
            <Field label="Любая дата недели">
              <input
                className="field"
                type="date"
                value={weekDate}
                onChange={(event) => {
                  setWeekDateReady(true);
                  setWeekDate(event.target.value);
                }}
              />
            </Field>
            <p className="mt-3 text-sm text-muted">
              {formatDate(`${range.from}T12:00:00.000Z`)} —{' '}
              {formatDate(`${range.to}T12:00:00.000Z`)}
              {' · '}
              {weekPlans.length} {pluralize(weekPlans.length, 'план', 'плана', 'планов')}
            </p>
            {!currentWeekHasPlans && weekPlans.length > 0 ? (
              <p className="mt-2 text-sm text-muted">
                На текущей неделе планов нет, показана неделя последнего плана.
              </p>
            ) : null}
            {weekPlans.length > 0 ? (
              <ul className="mt-3 space-y-1 text-sm">
                {weekPlans.map((plan) => (
                  <li key={plan.id}>
                    {plan.name} · {formatDate(plan.date)}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-sm text-muted">На этой неделе планов нет.</p>
            )}
          </Card>
        ) : (
          <Card>
            {plans.length === 0 ? (
              <p className="text-muted">Планов пока нет.</p>
            ) : (
              <ul className="grid gap-2 sm:grid-cols-2">
                {plans.map((plan) => (
                  <li key={plan.id}>
                    <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-line bg-paper/70 px-4 py-3">
                      <input
                        className="mt-1"
                        type="checkbox"
                        checked={selectedIds.includes(plan.id)}
                        onChange={() => togglePlan(plan.id)}
                      />
                      <span>
                        <span className="block font-semibold">{plan.name}</span>
                        <span className="text-sm text-muted">{formatDate(plan.date)}</span>
                      </span>
                    </label>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        )}
      </div>
    </Page>
  );
}
