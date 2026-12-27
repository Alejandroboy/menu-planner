import { createFileRoute, Link } from '@tanstack/react-router';
import { useMenuPlan } from '@/api/use-menu-plan.hook';
import { SmallRecipe } from '@/components/small-recipe';
import { MenuPlan, MenuPlanItem, MutationType } from '@/api/types';
import { useMenuPlanItem } from '@/api/use-menu-plan-item.hook';
import { ShoppingList } from '@/components/shopping-list';
import { PlanCopyTools } from '@/components/plan-copy-tools';
import { IconPlus } from '@/components/icons';
import {
  BackLink,
  Card,
  DeleteButton,
  EmptyState,
  InlineError,
  Page,
  PageHeader,
  Stat,
  StatusMessage,
  buttonClass,
} from '@/components/ui';
import { formatDate, pluralize } from '@/lib/format';
import { incompletePlanRecipes } from '@/lib/recipe-completeness';
import { useAuth } from '@/auth';
import { DEFAULT_SETTINGS, useSettings } from '@/api/use-settings.hook';
import { mealLabels, mealOrder } from '@/lib/meal-labels';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/api/client';
import { Button } from '@/components/ui';

export const Route = createFileRoute('/menu-plans/$menuPlanId')({
  component: MenuPlanPage,
});

function MenuPlanPage() {
  const { menuPlanId } = Route.useParams();
  const { data, isLoading, error } = useMenuPlan(Number(menuPlanId));
  const mutation = useMenuPlanItem(MutationType.DELETE, Number(menuPlanId));
  const { canWrite } = useAuth();
  const settings = useSettings().data ?? DEFAULT_SETTINGS;
  const labels = mealLabels(settings);
  const order = mealOrder(settings);
  const queryClient = useQueryClient();
  const archiveMutation = useMutation({
    mutationFn: (archived: boolean) => api.patch(`/menu-plans/${menuPlanId}`, { archived }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['menu-plans'] });
      await queryClient.invalidateQueries({ queryKey: ['menu-plans', Number(menuPlanId)] });
    },
  });

  if (isLoading) {
    return <StatusMessage title="Загружаем план…" />;
  }

  if (error) {
    return <StatusMessage title="Не удалось загрузить план" description={error.message} />;
  }

  const plan = data as MenuPlan;
  const grouped = order.map((mealType) => ({
    mealType,
    items: plan.items.filter((item) => item.mealType === mealType),
  }));
  const untyped = plan.items.filter((item) => !item.mealType);

  return (
    <Page>
      <div className="print:hidden">
        {plan.tripId ? (
          <BackLink to="/trips/$tripId" params={{ tripId: String(plan.tripId) }}>
            К выезду
          </BackLink>
        ) : (
          <BackLink to="/menu-plans">К планам</BackLink>
        )}
        <PageHeader
          eyebrow="План меню"
          title={plan.name}
          description={formatDate(plan.date)}
          actions={
            canWrite ? (
              <>
                <Link
                  to="/menu-plans/$menuPlanId/update"
                  params={{ menuPlanId }}
                  className={buttonClass({ variant: 'secondary' })}
                >
                  Изменить
                </Link>
                <Link
                  to="/menu-plans/$menuPlanId/item"
                  params={{ menuPlanId }}
                  className={buttonClass()}
                >
                  <IconPlus />
                  Добавить блюдо
                </Link>
                <Button variant="secondary" onClick={() => archiveMutation.mutate(!plan.archived)}>
                  {plan.archived ? 'Вернуть из архива' : 'В архив'}
                </Button>
              </>
            ) : null
          }
        />

        <p className="mb-4 text-sm text-muted sm:hidden">
          {plan.defaultServings ?? 1}{' '}
          {pluralize(plan.defaultServings ?? 1, 'порция', 'порции', 'порций')}
          {' · '}
          {plan.items.length} {pluralize(plan.items.length, 'блюдо', 'блюда', 'блюд')}
        </p>
        <div className="mb-6 hidden gap-3 sm:grid sm:grid-cols-3">
          <Stat label="Дата" value={formatDate(plan.date)} />
          <Stat
            label="Порций"
            value={`${plan.defaultServings ?? 1} ${pluralize(plan.defaultServings ?? 1, 'порция', 'порции', 'порций')}`}
          />
          <Stat
            label="Блюда"
            value={`${plan.items.length} ${pluralize(plan.items.length, 'позиция', 'позиции', 'позиций')}`}
          />
        </div>

        {canWrite ? (
          <PlanCopyTools
            menuPlanId={Number(menuPlanId)}
            planName={plan.name}
            planDate={plan.date}
            canScale={plan.items.length > 0}
          />
        ) : null}

        {plan.items.length === 0 ? (
          <EmptyState
            title="В плане пока нет блюд"
            description="Добавьте завтрак, обед или ужин — список покупок посчитается сам."
            action={
              canWrite ? (
                <Link
                  to="/menu-plans/$menuPlanId/item"
                  params={{ menuPlanId }}
                  className={buttonClass()}
                >
                  Добавить блюдо
                </Link>
              ) : null
            }
          />
        ) : (
          <>
            {mutation.isError ? (
              <InlineError>
                {(mutation.error as Error)?.message || 'Не удалось удалить блюдо из плана'}
              </InlineError>
            ) : null}
            <div className="mb-6 grid gap-4 lg:grid-cols-3">
              {grouped
                .filter(({ items }) => items.length > 0)
                .map(({ mealType, items }) => (
                  <MealColumn
                    key={mealType}
                    title={labels[mealType]}
                    menuPlanId={menuPlanId}
                    items={items}
                    canEdit={canWrite}
                    onDelete={(id) => mutation.mutate({ menuPlanItemId: id })}
                  />
                ))}
              {untyped.length > 0 ? (
                <MealColumn
                  title="Без типа"
                  menuPlanId={menuPlanId}
                  items={untyped}
                  canEdit={canWrite}
                  onDelete={(id) => mutation.mutate({ menuPlanItemId: id })}
                />
              ) : null}
            </div>
          </>
        )}
      </div>

      <ShoppingList
        menuPlanId={Number(menuPlanId)}
        planName={plan.name}
        planDate={formatDate(plan.date)}
        incompleteRecipes={incompletePlanRecipes(plan.items.map((item) => item.recipe))}
        checklistKey={`plan:${menuPlanId}`}
      />
    </Page>
  );
}

function MealColumn({
  title,
  menuPlanId,
  items,
  canEdit,
  onDelete,
}: {
  title: string;
  menuPlanId: string;
  items: MenuPlanItem[];
  canEdit: boolean;
  onDelete: (id: number) => void;
}) {
  return (
    <Card className="h-full">
      <h2 className="font-display text-2xl">{title}</h2>
      {items.length === 0 ? (
        <p className="mt-3 text-sm text-muted">Пока пусто</p>
      ) : (
        <ul className="mt-4 space-y-3">
          {items.map((item) => (
            <li key={item.id} className="rounded-2xl border border-line bg-paper/70 p-3">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <SmallRecipe
                    recipeId={item.recipeId}
                    name={item.recipe?.name ?? `Рецепт ${item.recipeId}`}
                  />
                  <p className="mt-1 text-sm text-muted">{item.servings} порц.</p>
                </div>
                {canEdit ? (
                  <DeleteButton
                    label="Удалить блюдо из плана"
                    confirmMessage="Убрать это блюдо из плана?"
                    onDelete={() => onDelete(item.id)}
                  />
                ) : null}
              </div>
              {canEdit ? (
                <Link
                  to="/menu-plans/$menuPlanId/item"
                  params={{ menuPlanId }}
                  search={{ menuPlanItemId: item.id }}
                  className={buttonClass({
                    variant: 'secondary',
                    className: 'mt-3 px-3 py-1.5',
                  })}
                >
                  Изменить
                </Link>
              ) : null}
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
