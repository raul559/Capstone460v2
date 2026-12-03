import { AccountListCard } from '@/features/account/components/account-list-card';
import { AccountRow } from '@/features/account/components/account-row';

/** Sign out stays disabled until authentication exists, so it never pretends to end a session. */
export function AccountSignOutCard() {
  return (
    <AccountListCard>
      <AccountRow icon="logOut" title="Sign out" />
    </AccountListCard>
  );
}
