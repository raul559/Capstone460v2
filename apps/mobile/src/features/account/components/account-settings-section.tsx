import { router } from 'expo-router';

import { AccountListCard } from '@/features/account/components/account-list-card';
import { AccountRow } from '@/features/account/components/account-row';

/** Profile, security, and check-up reminder settings. */
export function AccountSettingsSection() {
  return (
    <AccountListCard>
      <AccountRow
        icon="user"
        title="Personal details"
        subtitle="Your name"
        onPress={() => router.push('/personal-details')}
      />
      <AccountRow
        icon="keyRound"
        title="Password & security"
        subtitle="Change password, sign out other devices"
        onPress={() => router.push('/password-security')}
      />
      <AccountRow
        icon="bell"
        title="Notifications"
        subtitle="Check-up reminders"
        onPress={() => router.push('/notifications')}
      />
    </AccountListCard>
  );
}
