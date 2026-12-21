import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { PrismaExceptionFilter } from './prisma-exception.filter';

function host() {
  const payload: { status?: number; body?: unknown } = {};
  return {
    payload,
    switchToHttp: () => ({
      getResponse: () => ({
        status(code: number) {
          payload.status = code;
          return {
            json(body: unknown) {
              payload.body = body;
            },
          };
        },
      }),
    }),
  };
}

describe('PrismaExceptionFilter', () => {
  const filter = new PrismaExceptionFilter();

  it('maps missing rows to 404 and foreign-key conflicts to 409', () => {
    const missing = host();
    filter.catch({ code: 'P2025', message: 'Record not found' } as never, missing as never);
    assert.equal(missing.payload.status, 404);

    const conflict = host();
    filter.catch({ code: 'P2003', message: 'Foreign key' } as never, conflict as never);
    assert.equal(conflict.payload.status, 409);
    assert.deepEqual(conflict.payload.body, {
      statusCode: 409,
      message: 'Нельзя удалить запись: она используется в других данных.',
      code: 'P2003',
    });
  });
});
