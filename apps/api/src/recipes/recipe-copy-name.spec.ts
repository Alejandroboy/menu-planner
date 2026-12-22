import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { recipeCopyName } from './recipe-copy-name';

describe('recipeCopyName', () => {
  it('adds a copy suffix and keeps the name within 255 characters', () => {
    assert.equal(recipeCopyName('Азу'), 'Азу (копия)');
    assert.equal(recipeCopyName('а'.repeat(255)).length, 255);
    assert.equal(recipeCopyName('а'.repeat(255)).endsWith(' (копия)'), true);
  });
});
