import { useMemo, type ReactNode } from 'react';
import { createFileRoute, Link } from '@tanstack/react-router';
import { useIngredients } from '@/api/use-ingredients.hook';
import { useMenuPlans } from '@/api/use-menu-plans.hook';
import { useRecipes } from '@/api/use-recipes.hook';
import { Ingredient, MenuPlan, Recipe } from '@/api/types';
import { Card, EmptyState, Page, PageHeader, Stat, StatusMessage } from '@/components/ui';
import {
  collectDataQualityIssues,
  QUALITY_KIND_LABELS,
  type QualityIssueKind,
} from '@/lib/data-quality';
import { pluralize } from '@/lib/format';

export const Route = createFileRoute('/quality')({
  component: QualityPage,
});

function QualityPage() {
  const recipesQuery = useRecipes();
  const ingredientsQuery = useIngredients();
  const plansQuery = useMenuPlans();

  const issues = useMemo(
    () =>
      collectDataQualityIssues({
        recipes: (recipesQuery.data ?? []) as Recipe[],
        ingredients: (ingredientsQuery.data ?? []) as Ingredient[],
        plans: (plansQuery.data ?? []) as MenuPlan[],
      }),
    [recipesQuery.data, ingredientsQuery.data, plansQuery.data],
  );

  if (recipesQuery.isLoading || ingredientsQuery.isLoading || plansQuery.isLoading) {
    return <StatusMessage title="Проверяем каталог…" />;
  }

  const error = recipesQuery.error ?? ingredientsQuery.error ?? plansQuery.error;
  if (error) {
    return <StatusMessage title="Не удалось проверить каталог" description={error.message} />;
  }

  const grouped = issues.reduce((groups, issue) => {
    const current = groups.get(issue.kind) ?? [];
    current.push(issue);
    groups.set(issue.kind, current);
    return groups;
  }, new Map<QualityIssueKind, typeof issues>());

  return (
    <Page>
      <PageHeader
        eyebrow="Каталог"
        title="Проверка данных"
        description="Собраны рецепты, продукты и планы, которые мешают считать меню и закупку."
      />

      <div className="mb-6 grid gap-3 sm:grid-cols-3">
        <Stat
          label="Замечания"
          value={`${issues.length} ${pluralize(issues.length, 'пункт', 'пункта', 'пунктов')}`}
        />
        <Stat label="Рецепты" value={(recipesQuery.data ?? []).length} />
        <Stat label="Продукты" value={(ingredientsQuery.data ?? []).length} />
      </div>

      {issues.length === 0 ? (
        <EmptyState
          title="Каталог выглядит целым"
          description="Неполных рецептов, странных единиц и пустых планов сейчас нет."
        />
      ) : (
        <div className="space-y-6">
          {[...grouped.entries()].map(([kind, items]) => (
            <section key={kind}>
              <h2 className="mb-3 font-display text-2xl">
                {QUALITY_KIND_LABELS[kind]}
                <span className="ml-2 text-base font-sans font-semibold text-muted">
                  {items.length}
                </span>
              </h2>
              <ul className="grid gap-3 sm:grid-cols-2">
                {items.map((issue) => (
                  <li key={issue.id}>
                    <Card>
                      <QualityIssueLink href={issue.href}>
                        <p className="font-semibold">{issue.title}</p>
                        <p className="mt-1 text-sm text-muted">{issue.detail}</p>
                      </QualityIssueLink>
                    </Card>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}
    </Page>
  );
}

function QualityIssueLink({ href, children }: { href: string; children: ReactNode }) {
  const recipe = href.match(/^\/recipes\/(\d+)$/);
  if (recipe) {
    return (
      <Link to="/recipes/$recipeId" params={{ recipeId: recipe[1] }} className="block">
        {children}
      </Link>
    );
  }

  const ingredient = href.match(/^\/ingredients\/(\d+)$/);
  if (ingredient) {
    return (
      <Link
        to="/ingredients/$ingredientId"
        params={{ ingredientId: ingredient[1] }}
        className="block"
      >
        {children}
      </Link>
    );
  }

  const plan = href.match(/^\/menu-plans\/(\d+)$/);
  if (plan) {
    return (
      <Link to="/menu-plans/$menuPlanId" params={{ menuPlanId: plan[1] }} className="block">
        {children}
      </Link>
    );
  }

  return <div>{children}</div>;
}
