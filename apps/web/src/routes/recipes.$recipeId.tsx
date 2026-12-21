import { useEffect, useState } from 'react';
import { createFileRoute, Link } from '@tanstack/react-router';
import { useRecipe } from '@/api/use-recipe.hook';
import { SmallIngredient } from '@/components/small-ingredient';
import { Recipe, RecipeIngredient } from '@/api/types';
import { IconPlus } from '@/components/icons';
import {
  BackLink,
  EmptyState,
  Field,
  InlineError,
  Page,
  PageHeader,
  Stat,
  StatusMessage,
  buttonClass,
} from '@/components/ui';
import { formatRecipeGrams, pluralize } from '@/lib/format';
import { incompleteRecipeWarning } from '@/lib/recipe-completeness';
import { scaleGrossWeight } from '@/lib/recipe-scale';
import { recipeTotals } from '@/lib/recipe-yield';
import { useAuth } from '@/auth';

export const Route = createFileRoute('/recipes/$recipeId')({
  component: RecipePage,
});

function RecipePage() {
  const { recipeId } = Route.useParams();
  const { data, isLoading, error } = useRecipe(Number(recipeId));
  const { authenticated } = useAuth();
  const recipe = data as Recipe | undefined;
  const [servingsInput, setServingsInput] = useState('1');

  useEffect(() => {
    if (recipe) {
      setServingsInput(String(Math.max(1, recipe.defaultServings || 1)));
    }
  }, [recipe?.id, recipe?.defaultServings]);

  if (isLoading) {
    return <StatusMessage title="Загружаем рецепт…" />;
  }

  if (error || !recipe) {
    return <StatusMessage title="Не удалось загрузить рецепт" description={error?.message} />;
  }

  const servings = Math.max(1, Number(servingsInput) || 1);
  const ingredientCount = recipe.ingredients.length;
  const completenessWarning = incompleteRecipeWarning(recipe);
  const totals = recipeTotals(
    recipe.ingredients.map((row) => ({
      ...row,
      grossWeightG: scaleGrossWeight(row.grossWeightG, servings),
    })),
  );

  return (
    <Page>
      <BackLink to="/recipes">К рецептам</BackLink>
      <PageHeader
        eyebrow="Рецепт"
        title={recipe.name}
        description={recipe.description || 'Описание пока не добавлено.'}
        actions={
          authenticated ? (
            <Link
              to="/recipes/$recipeId/update"
              params={{ recipeId }}
              className={buttonClass({ variant: 'secondary' })}
            >
              Изменить рецепт
            </Link>
          ) : null
        }
      />

      {completenessWarning ? <InlineError>{completenessWarning}</InlineError> : null}

      <div className="mb-6 grid gap-3 sm:grid-cols-3">
        <Stat label="Порция" value={recipe.portionWeightG ? `${recipe.portionWeightG} г` : '—'} />
        <Stat label="Сервировка" value={`${recipe.defaultServings} порц.`} />
        <Stat
          label="Состав"
          value={`${ingredientCount} ${pluralize(ingredientCount, 'продукт', 'продукта', 'продуктов')}`}
        />
        <Stat label="Брутто" value={ingredientCount ? formatRecipeGrams(totals.grossG) : '—'} />
        <Stat label="Нетто" value={ingredientCount ? formatRecipeGrams(totals.netG) : '—'} />
        <Stat label="Выход" value={ingredientCount ? formatRecipeGrams(totals.yieldG) : '—'} />
      </div>

      {ingredientCount > 0 ? (
        <div className="mb-6 max-w-xs">
          <Field
            label="Порций"
            hint="Состав, нетто и выход пересчитываются на выбранное число порций. В рецепте веса хранятся на одну порцию."
          >
            <input
              className="field"
              type="number"
              min="1"
              step="1"
              value={servingsInput}
              onChange={(event) => setServingsInput(event.target.value)}
            />
          </Field>
        </div>
      ) : null}

      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="font-display text-2xl">Ингредиенты</h2>
        {authenticated ? (
          <Link to="/recipes/$recipeId/item" params={{ recipeId }} className={buttonClass()}>
            <IconPlus />
            Добавить
          </Link>
        ) : null}
      </div>

      {ingredientCount > 0 ? (
        <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {recipe.ingredients.map((ingredient: RecipeIngredient) => (
            <li key={ingredient.id}>
              <SmallIngredient {...ingredient} servings={servings} />
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState
          title="Нет ингредиентов"
          description="Добавьте продукты, чтобы рецепт участвовал в списке покупок."
          action={
            authenticated ? (
              <Link to="/recipes/$recipeId/item" params={{ recipeId }} className={buttonClass()}>
                Добавить ингредиент
              </Link>
            ) : null
          }
        />
      )}
    </Page>
  );
}
