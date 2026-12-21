import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { formatInUseMessage, uniqueNames } from './in-use-conflict';

describe('formatInUseMessage', () => {
  it('names a single dependency in singular form', () => {
    assert.equal(
      formatInUseMessage({
        entity: 'рецепт',
        name: 'Азу',
        usageSingular: 'плане меню',
        usagePlural: 'планах меню',
        names: ['Понедельник', 'Понедельник'],
      }),
      'Нельзя удалить рецепт «Азу»: он используется в плане меню «Понедельник».',
    );
  });

  it('lists several dependencies and counts the rest', () => {
    assert.equal(
      formatInUseMessage({
        entity: 'ингредиент',
        name: 'Капуста',
        usageSingular: 'рецепте',
        usagePlural: 'рецептах',
        names: ['Салат', 'Щи', 'Борщ', 'Рагу', 'Голубцы', 'Суп'],
      }),
      'Нельзя удалить ингредиент «Капуста»: он используется в рецептах «Салат», «Щи», «Борщ», «Рагу», «Голубцы» и ещё 1.',
    );
  });

  it('drops empty names', () => {
    assert.deepEqual(uniqueNames(['Азу', ' ', null, 'Азу', 'Салат']), ['Азу', 'Салат']);
  });
});
