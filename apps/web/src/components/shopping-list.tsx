import { useShoppingList } from '@/api/use-shopping-list.hook';
import { ShoppingItem } from '@/api/types';
import { Card } from '@/components/ui';
import { formatGrams, formatShoppingQuantity, pluralize } from '@/lib/format';

export const ShoppingList = ({
  menuPlanId,
  incompleteRecipes = [],
}: {
  menuPlanId: number;
  incompleteRecipes?: string[];
}) => {
  const { data, isLoading, error } = useShoppingList(menuPlanId);

  if (isLoading) {
    return (
      <Card>
        <p className="text-muted">Считаем список покупок…</p>
      </Card>
    );
  }

  if (error) {
    return (
      <Card>
        <h2 className="font-display text-2xl">Список покупок</h2>
        <p className="mt-2 text-muted">Пока нечего закупать для этого плана.</p>
      </Card>
    );
  }

  const items = (data ?? []) as ShoppingItem[];
  const totalGrams = items.reduce((sum, item) => sum + item.grams, 0);

  return (
    <Card>
      <div className="mb-4 flex items-end justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl">Список покупок</h2>
          <p className="mt-1 text-sm text-muted">
            {items.length} {pluralize(items.length, 'позиция', 'позиции', 'позиций')}
          </p>
        </div>
        {items.length > 0 ? (
          <p className="text-sm font-semibold">{formatGrams(totalGrams)}</p>
        ) : null}
      </div>
      {incompleteRecipes.length > 0 ? (
        <p className="mb-4 rounded-2xl border border-line bg-clay-50 px-4 py-3 text-sm text-clay-600">
          В закупке не хватает веса у рецептов: {incompleteRecipes.join(', ')}. Заполните брутто в
          составе, иначе список будет неполным.
        </p>
      ) : null}
      {items.length > 0 ? (
        <ul className="divide-y divide-line">
          {items.map((item: ShoppingItem) => (
            <li key={item.name} className="flex items-center justify-between gap-4 py-3">
              <span className="font-medium">{item.name}</span>
              <span className="text-sm text-muted">
                {formatShoppingQuantity(item.quantity, item.unit)}
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-muted">Добавьте блюда в план, чтобы получить закупку.</p>
      )}
    </Card>
  );
};
