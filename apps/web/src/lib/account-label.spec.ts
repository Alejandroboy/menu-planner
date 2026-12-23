import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { accountLabel } from './account-label.ts';

describe('account label', () => {
  it('prefers the person name over email and username', () => {
    assert.equal(
      accountLabel({
        displayName: 'Маша',
        email: 'masha@example.com',
        username: 'masha',
      }),
      'Маша',
    );
  });

  it('shows email when the kitchen never stored a person name', () => {
    assert.equal(
      accountLabel({
        displayName: null,
        email: 'beta-cycle@users.local',
        username: 'beta-cycle',
      }),
      'beta-cycle@users.local',
    );
  });
});
