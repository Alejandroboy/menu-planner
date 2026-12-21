-- Access import stored 0 as "unset" for default servings. Treat that as 1.
UPDATE "recipes" SET "defaultServings" = 1 WHERE "defaultServings" < 1;
UPDATE "menu_plan_items" SET "servings" = 1 WHERE "servings" < 1;

ALTER TABLE "recipes"
  ADD CONSTRAINT "recipes_defaultServings_min" CHECK ("defaultServings" >= 1);

ALTER TABLE "menu_plan_items"
  ADD CONSTRAINT "menu_plan_items_servings_min" CHECK ("servings" >= 1);
