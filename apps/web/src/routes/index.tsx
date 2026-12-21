import type { ReactNode } from 'react';
import { createFileRoute, Link } from '@tanstack/react-router';
import { useIngredients } from '@/api/use-ingredients.hook';
import { useMenuPlans } from '@/api/use-menu-plans.hook';
import { useRecipes } from '@/api/use-recipes.hook';
import { IconBowl, IconCalendar, IconLeaf } from '@/components/icons';
import { Card, Page, PageHeader, buttonClass } from '@/components/ui';
import { pluralize } from '@/lib/format';

export const Route = createFileRoute('/')({
  component: MainPage,
});

function MainPage() {
  const recipes = useRecipes();
  const ingredients = useIngredients();
  const plans = useMenuPlans();

  const recipeCount = recipes.data?.length ?? 0;
  const ingredientCount = ingredients.data?.length ?? 0;
  const planCount = plans.data?.length ?? 0;

  return (
    <Page>
      <PageHeader
        eyebrow="Кухня под контролем"
        title="Соберите меню и список покупок"
        description="Храните рецепты и продукты, составляйте планы на день и сразу получайте закупку с учётом обработки."
      />

      <div className="grid gap-4 md:grid-cols-3">
        <HomeCard
          to="/menu-plans"
          icon={<IconCalendar />}
          title="Планы меню"
          description="Завтрак, обед и ужин на выбранную дату."
          meta={
            plans.isLoading
              ? 'Загрузка…'
              : `${planCount} ${pluralize(planCount, 'план', 'плана', 'планов')}`
          }
        />
        <HomeCard
          to="/recipes"
          icon={<IconBowl />}
          title="Рецепты"
          description="Состав, порции и способы обработки."
          meta={
            recipes.isLoading
              ? 'Загрузка…'
              : `${recipeCount} ${pluralize(recipeCount, 'рецепт', 'рецепта', 'рецептов')}`
          }
        />
        <HomeCard
          to="/ingredients"
          icon={<IconLeaf />}
          title="Ингредиенты"
          description="Единицы, вес и коэффициенты выхода."
          meta={
            ingredients.isLoading
              ? 'Загрузка…'
              : `${ingredientCount} ${pluralize(ingredientCount, 'продукт', 'продукта', 'продуктов')}`
          }
        />
      </div>
    </Page>
  );
}

function HomeCard({
  to,
  icon,
  title,
  description,
  meta,
}: {
  to: '/menu-plans' | '/recipes' | '/ingredients';
  icon: ReactNode;
  title: string;
  description: string;
  meta: string;
}) {
  return (
    <Card className="flex h-full flex-col">
      <span className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-forest-50 text-forest-700">
        {icon}
      </span>
      <h2 className="font-display text-2xl">{title}</h2>
      <p className="mt-2 flex-1 text-muted">{description}</p>
      <p className="mt-5 text-sm font-semibold text-forest-700">{meta}</p>
      <Link to={to} className={buttonClass({ variant: 'secondary', className: 'mt-4 w-fit' })}>
        Открыть
      </Link>
    </Card>
  );
}
