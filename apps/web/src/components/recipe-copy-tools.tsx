import { FormEvent, useState } from 'react';
import { useDuplicateRecipe } from '@/api/use-duplicate-recipe.hook';
import { Button, Card, Field } from '@/components/ui';

export function RecipeCopyTools({ recipeId, recipeName }: { recipeId: number; recipeName: string }) {
  const duplicate = useDuplicateRecipe(recipeId);
  const [open, setOpen] = useState(false);
  const [copyName, setCopyName] = useState(`${recipeName} (копия)`);

  function openDuplicate() {
    setCopyName(`${recipeName} (копия)`);
    setOpen(true);
  }

  function handleDuplicate(event: FormEvent) {
    event.preventDefault();
    duplicate.mutate({ name: copyName });
  }

  return (
    <div className="mb-6 print:hidden">
      <Button type="button" variant="secondary" onClick={openDuplicate}>
        Дублировать
      </Button>

      {open ? (
        <Card className="mt-4 max-w-xl">
          <h2 className="font-display text-2xl">Копия рецепта</h2>
          <p className="mt-1 text-sm text-muted">
            Состав, порции и обработка перенесутся в новый рецепт. Исходное блюдо не изменится.
          </p>
          <form className="mt-4" onSubmit={handleDuplicate}>
            <Field label="Название">
              <input
                className="field"
                type="text"
                value={copyName}
                onChange={(event) => setCopyName(event.target.value)}
              />
            </Field>
            {duplicate.isError ? (
              <p className="mt-3 text-sm text-clay-600">
                {(duplicate.error as Error)?.message || 'Не удалось скопировать рецепт'}
              </p>
            ) : null}
            <div className="mt-6 flex flex-wrap gap-2">
              <Button type="submit" disabled={!copyName.trim() || duplicate.isPending}>
                {duplicate.isPending ? 'Копируем…' : 'Создать копию'}
              </Button>
              <Button type="button" variant="secondary" onClick={() => setOpen(false)}>
                Отмена
              </Button>
            </div>
          </form>
        </Card>
      ) : null}
    </div>
  );
}
