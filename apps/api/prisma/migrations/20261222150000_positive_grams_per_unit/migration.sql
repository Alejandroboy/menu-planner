-- Shopping divides brutto grams by gramsPerUnit. Zero used to be stored from
-- empty forms and then silently treated as 1 gram per unit.
UPDATE "ingredients" AS ingredient
SET "gramsPerUnit" = COALESCE(
  (
    SELECT unit."gramsPerUnit"
    FROM "units" AS unit
    WHERE unit.id = ingredient."unitId"
      AND unit."gramsPerUnit" > 0
  ),
  1
)
WHERE ingredient."gramsPerUnit" <= 0;

ALTER TABLE "ingredients"
  ADD CONSTRAINT "ingredients_gramsPerUnit_positive" CHECK ("gramsPerUnit" > 0);
