import { router } from 'expo-router';

import { AccountListCard } from '@/features/account/components/account-list-card';
import { AccountRow } from '@/features/account/components/account-row';

/** Profile, security, and notification settings. Only Personal details has a service behind it. */
export function AccountSettingsSection() {
  return (
    <AccountListCard>
      <AccountRow
        icon="user"
        title="Personal details"
        subtitle="Your name"
        onPress={() => router.push('/personal-details')}
      />
      <AccountRow icon="keyRound" title="Password & security" />
      <AccountRow icon="bell" title="Notifications" subtitle="Product updates" />
    </AccountListCard>
  );
}
