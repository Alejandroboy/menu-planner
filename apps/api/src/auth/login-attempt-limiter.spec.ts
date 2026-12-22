import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { HttpException } from '@nestjs/common';
import { LoginAttemptLimiter } from './login-attempt-limiter';

describe('LoginAttemptLimiter', () => {
  it('locks an address after five failed passwords', async () => {
    const limiter = new LoginAttemptLimiter({ now: () => 1_000 });

    for (let i = 0; i < 5; i += 1) {
      await limiter.assertAllowed('10.0.0.1');
      await limiter.recordFailure('10.0.0.1');
    }

    await assert.rejects(
      () => limiter.assertAllowed('10.0.0.1'),
      (error: unknown) => {
        assert.equal(error instanceof HttpException, true);
        assert.equal((error as HttpException).getStatus(), 429);
        assert.equal(
          (error as HttpException).message,
          'Слишком много попыток входа. Попробуйте через 15 минут.',
        );
        return true;
      },
    );
    await limiter.assertAllowed('10.0.0.2');
  });

  it('clears failures after a successful login', async () => {
    const limiter = new LoginAttemptLimiter({ now: () => 1_000 });

    await limiter.recordFailure('10.0.0.1');
    await limiter.recordFailure('10.0.0.1');
    await limiter.reset('10.0.0.1');

    await limiter.assertAllowed('10.0.0.1');
  });

  it('unlocks the address after the window expires', async () => {
    let now = 1_000;
    const limiter = new LoginAttemptLimiter({ now: () => now });

    for (let i = 0; i < 5; i += 1) {
      await limiter.recordFailure('10.0.0.1');
    }

    now += 15 * 60 * 1000;
    await limiter.assertAllowed('10.0.0.1');
  });
});
