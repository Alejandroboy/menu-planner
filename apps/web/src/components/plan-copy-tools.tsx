import { FormEvent, useState } from 'react';
import { useDuplicateMenuPlan } from '@/api/use-duplicate-menu-plan.hook';
import { useScaleMenuPlanServings } from '@/api/use-scale-menu-plan-servings.hook';
import { Button, Card, Field } from '@/components/ui';
import { shiftDateInput } from '@/lib/plan-dates';
import { toDateInputValue } from '@/lib/format';

export function PlanCopyTools({
  menuPlanId,
  planName,
  planDate,
  canScale,
}: {
  menuPlanId: number;
  planName: string;
  planDate: string;
  canScale: boolean;
}) {
  const duplicate = useDuplicateMenuPlan(menuPlanId);
  const scale = useScaleMenuPlanServings(menuPlanId);
  const [panel, setPanel] = useState<'duplicate' | 'scale' | null>(null);
  const [copyName, setCopyName] = useState(planName);
  const [copyDate, setCopyDate] = useState(shiftDateInput(planDate, 1));
  const [copyFactor, setCopyFactor] = useState('1');
  const [scaleFactor, setScaleFactor] = useState('2');

  function openDuplicate() {
    setCopyName(planName);
    setCopyDate(shiftDateInput(toDateInputValue(planDate), 1));
    setCopyFactor('1');
    setPanel('duplicate');
  }

  function handleDuplicate(event: FormEvent) {
    event.preventDefault();
    duplicate.mutate({
      name: copyName,
      date: copyDate,
      servingsFactor: Number(copyFactor),
    });
  }

  function handleScale(event: FormEvent) {
    event.preventDefault();
    scale.mutate(
      { factor: Number(scaleFactor) },
      {
        onSuccess: () => setPanel(null),
      },
    );
  }

  return (
    <div className="mb-6">
      <div className="flex flex-wrap gap-2">
        <Button type="button" variant="secondary" onClick={openDuplicate}>
          Дублировать
        </Button>
        {canScale ? (
          <Button
            type="button"
            variant="secondary"
            onClick={() => setPanel(panel === 'scale' ? null : 'scale')}
          >
            Масштабировать порции
          </Button>
        ) : null}
      </div>

      {panel === 'duplicate' ? (
        <Card className="mt-4 max-w-xl">
          <h2 className="font-display text-2xl">Копия плана</h2>
          <p className="mt-1 text-sm text-muted">
            Блюда перенесутся на новую дату. Коэффициент умножает порции всех блюд сразу.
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
            <Field label="Дата">
              <input
                className="field"
                type="date"
                value={copyDate}
                onChange={(event) => setCopyDate(event.target.value)}
              />
            </Field>
            <Field
              label="Коэффициент порций"
              hint="1 — без изменений. Порции округляются до целого, минимум 1."
            >
              <input
                className="field"
                type="number"
                min="0.01"
                max="100"
                step="0.01"
                value={copyFactor}
                onChange={(event) => setCopyFactor(event.target.value)}
              />
            </Field>
            {duplicate.isError ? (
              <p className="mt-3 text-sm text-clay-600">
                {(duplicate.error as Error)?.message || 'Не удалось скопировать план'}
              </p>
            ) : null}
            <div className="mt-6 flex flex-wrap gap-2">
              <Button
                type="submit"
                disabled={
                  !copyName.trim() ||
                  !copyDate ||
                  !(Number(copyFactor) > 0) ||
                  duplicate.isPending
                }
              >
                {duplicate.isPending ? 'Копируем…' : 'Создать копию'}
              </Button>
              <Button type="button" variant="secondary" onClick={() => setPanel(null)}>
                Отмена
              </Button>
            </div>
          </form>
        </Card>
      ) : null}

      {panel === 'scale' ? (
        <Card className="mt-4 max-w-xl">
          <h2 className="font-display text-2xl">Порции всего плана</h2>
          <p className="mt-1 text-sm text-muted">
            Коэффициент применится ко всем блюдам. Порции округляются до целого, минимум 1.
          </p>
          <form className="mt-4" onSubmit={handleScale}>
            <Field label="Коэффициент порций">
              <input
                className="field"
                type="number"
                min="0.01"
                max="100"
                step="0.01"
                value={scaleFactor}
                onChange={(event) => setScaleFactor(event.target.value)}
              />
            </Field>
            {scale.isError ? (
              <p className="mt-3 text-sm text-clay-600">
                {(scale.error as Error)?.message || 'Не удалось изменить порции'}
              </p>
            ) : null}
            <div className="mt-6 flex flex-wrap gap-2">
              <Button type="submit" disabled={!(Number(scaleFactor) > 0) || scale.isPending}>
                {scale.isPending ? 'Сохраняем…' : 'Применить'}
              </Button>
              <Button type="button" variant="secondary" onClick={() => setPanel(null)}>
                Отмена
              </Button>
            </div>
          </form>
        </Card>
      ) : null}
    </div>
  );
}
