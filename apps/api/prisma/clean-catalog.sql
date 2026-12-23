-- Catalog hygiene for existing databases and for seed.sql after inserts.
-- Does not invent missing brutto weights or rewrite historical plan dates.

UPDATE ingredients
SET "unitId" = (
  SELECT units.id
  FROM units
  WHERE units.name = 'кг.'
    AND units."kitchenId" = ingredients."kitchenId"
)
WHERE name IN ('Колбаса копченая', 'Чернослив')
  AND "gramsPerUnit" >= 100
  AND "unitId" = (
    SELECT units.id
    FROM units
    WHERE units.name = 'гр.'
      AND units."kitchenId" = ingredients."kitchenId"
  );

UPDATE recipes
SET name = 'Лапша с овощами'
WHERE name = 'Какая-то шляпа';

UPDATE recipes
SET name = 'Салат из кальмара, яйца и яблок'
WHERE btrim(name) = '';

DELETE FROM menu_plans
WHERE name IN (
    'План тест',
    'Тест Йопта',
    'Ышо Тест',
    'Тест группировки',
    'Мега план',
    'Лазаньи'
  )
  OR name ILIKE 'apitest%'
  OR name ILIKE 'e2e-%';

DELETE FROM recipes
WHERE (
    name IN ('TEst test', 'рвыарршгавыршгргщыа')
    OR name ILIKE 'apitest%'
    OR name ILIKE 'e2e-%'
  )
  AND NOT EXISTS (
    SELECT 1 FROM menu_plan_items item WHERE item."recipeId" = recipes.id
  );

DELETE FROM ingredients
WHERE (
    name IN ('Test')
    OR name ILIKE 'apitest%'
    OR name ILIKE 'e2e-%'
  )
  AND NOT EXISTS (
    SELECT 1 FROM recipe_ingredients row WHERE row."ingredientId" = ingredients.id
  );

WITH computed AS (
  SELECT
    recipe.id,
    ROUND(
      SUM(
        (
          CASE
            WHEN row."applyColdProcessing" THEN row."grossWeightG" * ingredient."lossCold"
            ELSE row."grossWeightG"
          END
        ) * CASE processing."yieldKind"
          WHEN 'BOIL' THEN ingredient."lossBoil"
          WHEN 'FRY' THEN ingredient."lossFry"
          WHEN 'BAKE' THEN ingredient."lossBake"
          ELSE 1
        END
      )
    )::int AS portion
  FROM recipes AS recipe
  JOIN recipe_ingredients AS row ON row."recipeId" = recipe.id
  JOIN ingredients AS ingredient ON ingredient.id = row."ingredientId"
  JOIN processing_types AS processing ON processing.id = row."processingTypeId"
  WHERE COALESCE(recipe."portionWeightG", 0) <= 0
    AND NOT EXISTS (
      SELECT 1
      FROM recipe_ingredients AS incomplete
      WHERE incomplete."recipeId" = recipe.id
        AND incomplete."grossWeightG" < 1
    )
  GROUP BY recipe.id
)
UPDATE recipes AS recipe
SET "portionWeightG" = computed.portion
FROM computed
WHERE recipe.id = computed.id
  AND computed.portion BETWEEN 1 AND 5000;
