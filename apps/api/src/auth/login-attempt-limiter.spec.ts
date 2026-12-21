import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { HttpException } from '@nestjs/common';
import { LoginAttemptLimiter } from './login-attempt-limiter';

describe('LoginAttemptLimiter', () => {
  it('locks an address after five failed passwords', () => {
    const limiter = new LoginAttemptLimiter({ now: () => 1_000 });

    for (let i = 0; i < 5; i += 1) {
      limiter.assertAllowed('10.0.0.1');
      limiter.recordFailure('10.0.0.1');
    }

    assert.throws(() => limiter.assertAllowed('10.0.0.1'), (error: unknown) => {
      assert.equal(error instanceof HttpException, true);
      assert.equal((error as HttpException).getStatus(), 429);
      assert.equal(
        (error as HttpException).message,
        'Слишком много попыток входа. Попробуйте через 15 минут.',
      );
      return true;
    });
    limiter.assertAllowed('10.0.0.2');
  });

  it('clears failures after a successful login', () => {
    const limiter = new LoginAttemptLimiter({ now: () => 1_000 });

    limiter.recordFailure('10.0.0.1');
    limiter.recordFailure('10.0.0.1');
    limiter.reset('10.0.0.1');

    limiter.assertAllowed('10.0.0.1');
  });

  it('unlocks the address after the window expires', () => {
    let now = 1_000;
    const limiter = new LoginAttemptLimiter({ now: () => now });

    for (let i = 0; i < 5; i += 1) {
      limiter.recordFailure('10.0.0.1');
    }

    now += 15 * 60 * 1000;
    limiter.assertAllowed('10.0.0.1');
  });
});
