import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { processingTypeHelper } from './processing-type-helper.ts';

describe('processingTypeHelper', () => {
  it('maps known processing types and falls back for unknown ids', () => {
    assert.equal(processingTypeHelper(1), 'Варка');
    assert.equal(processingTypeHelper(2), 'Жарка');
    assert.equal(processingTypeHelper(3), 'Запекание');
    assert.equal(processingTypeHelper(4), 'Нет обработки');
    assert.equal(processingTypeHelper(99), 'Добавьте способ обработки');
  });
});
