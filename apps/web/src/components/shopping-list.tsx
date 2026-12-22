import { useState } from 'react';
import { useShoppingList } from '@/api/use-shopping-list.hook';
import { ShoppingItem } from '@/api/types';
import { Button, Card } from '@/components/ui';
import {
  formatGrams,
  formatShoppingListText,
  formatShoppingQuantity,
  pluralize,
} from '@/lib/format';

export const ShoppingList = ({
  menuPlanId,
  items: providedItems,
  isLoading: providedLoading,
  error: providedError,
  planName,
  planDate,
  incompleteRecipes = [],
  emptyHint = 'Добавьте блюда в план, чтобы получить закупку.',
}: {
  menuPlanId?: number;
  items?: ShoppingItem[];
  isLoading?: boolean;
  error?: Error | null;
  planName?: string;
  planDate?: string;
  incompleteRecipes?: string[];
  emptyHint?: string;
}) => {
  const query = useShoppingList(providedItems ? undefined : menuPlanId);
  const isLoading = providedItems ? Boolean(providedLoading) : query.isLoading;
  const error = providedItems ? providedError : query.error;
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'error'>('idle');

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
        <p className="mt-2 text-muted">{error.message || 'Не удалось посчитать закупку.'}</p>
      </Card>
    );
  }

  const items = (providedItems ?? query.data ?? []) as ShoppingItem[];
  const totalGrams = items.reduce((sum, item) => sum + item.grams, 0);
  const listText = formatShoppingListText({
    planName,
    planDate,
    items,
    incompleteRecipes,
  });

  async function handleCopy() {
    try {
      await copyText(listText);
      setCopyState('copied');
      window.setTimeout(() => setCopyState('idle'), 2000);
    } catch {
      setCopyState('error');
    }
  }

  return (
    <Card className="print:border-0 print:bg-white print:p-0 print:shadow-none">
      {planName ? (
        <div className="mb-4 hidden print:block">
          <p className="font-display text-2xl">{planName}</p>
          {planDate ? <p className="mt-1 text-sm text-muted">{planDate}</p> : null}
        </div>
      ) : null}
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-display text-2xl">Список покупок</h2>
          <p className="mt-1 text-sm text-muted">
            {items.length} {pluralize(items.length, 'позиция', 'позиции', 'позиций')}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {items.length > 0 ? (
            <p className="text-sm font-semibold">{formatGrams(totalGrams)}</p>
          ) : null}
          {items.length > 0 ? (
            <div className="flex flex-wrap gap-2 print:hidden">
              <Button variant="secondary" onClick={handleCopy}>
                {copyState === 'copied' ? 'Скопировано' : 'Скопировать'}
              </Button>
              <Button variant="secondary" onClick={() => window.print()}>
                Печать
              </Button>
            </div>
          ) : null}
        </div>
      </div>
      {copyState === 'error' ? (
        <p className="mb-4 text-sm text-clay-600 print:hidden">Не удалось скопировать список.</p>
      ) : null}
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
        <p className="text-muted">{emptyHint}</p>
      )}
    </Card>
  );
};

async function copyText(text: string) {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return;
    } catch {
      // Fall back when the browser blocks the async clipboard API.
    }
  }

  const area = document.createElement('textarea');
  area.value = text;
  area.setAttribute('readonly', '');
  area.style.position = 'fixed';
  area.style.left = '-9999px';
  document.body.appendChild(area);
  area.select();
  const copied = document.execCommand('copy');
  document.body.removeChild(area);
  if (!copied) {
    throw new Error('copy failed');
  }
}
