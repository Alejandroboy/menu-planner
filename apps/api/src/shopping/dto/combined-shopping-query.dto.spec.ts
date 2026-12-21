import 'reflect-metadata';
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { CombinedShoppingQueryDto, parsePlanIds } from './combined-shopping-query.dto';

describe('combined shopping query', () => {
  it('parses unique positive plan ids', () => {
    assert.deepEqual(parsePlanIds('3, 1, 3, nope, 0'), [3, 1]);
    assert.deepEqual(parsePlanIds(undefined), []);
  });

  it('accepts a date range and rejects a malformed day', async () => {
    const valid = await validate(
      plainToInstance(CombinedShoppingQueryDto, {
        from: '2026-12-21',
        to: '2026-12-27',
      }),
    );
    const invalid = await validate(
      plainToInstance(CombinedShoppingQueryDto, {
        from: '21.12.2026',
        to: '2026-12-27',
      }),
    );

    assert.equal(valid.length, 0);
    assert.equal(invalid.length > 0, true);
  });
});
