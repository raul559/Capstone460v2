import type { MyAccount } from '@/api/me';
import { describeSignedInUser } from '@/features/account/utils/describe-signed-in-user';

function account(first: string | null, last: string | null): MyAccount {
  return {
    id: '11111111-1111-4111-8111-111111111111',
    role: 'patient',
    first_name: first,
    last_name: last,
  };
}

describe('describeSignedInUser', () => {
  it('shows the name and email when both exist', () => {
    expect(describeSignedInUser('ada@example.com', account('Ada', 'Lovelace'), false)).toBe(
      "You're signed in as Ada Lovelace (ada@example.com).",
    );
  });

  it('falls back to the email when there is no name', () => {
    expect(describeSignedInUser('ada@example.com', account(null, null), false)).toBe(
      "You're signed in as ada@example.com.",
    );
  });

  it('uses a single name when only one is set', () => {
    expect(describeSignedInUser(null, account('Ada', null), false)).toBe(
      "You're signed in as Ada.",
    );
  });

  it('says so when the profile could not be loaded', () => {
    expect(describeSignedInUser('ada@example.com', undefined, true)).toBe(
      "You're signed in as ada@example.com. Your profile couldn't be loaded right now.",
    );
  });
});
