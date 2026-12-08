import { AccountListCard } from '@/features/account/components/account-list-card';
import { AccountRow } from '@/features/account/components/account-row';

/** Profile, security, and notification settings. None has an account service behind it yet. */
export function AccountSettingsSection() {
  return (
    <AccountListCard>
      <AccountRow icon="user" title="Personal details" subtitle="Name, email and profile" />
      <AccountRow icon="keyRound" title="Password & security" />
      <AccountRow icon="bell" title="Notifications" subtitle="Product updates" />
    </AccountListCard>
  );
}
