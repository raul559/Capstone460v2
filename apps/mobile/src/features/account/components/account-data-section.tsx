import { router } from 'expo-router';

import { AccountListCard } from '@/features/account/components/account-list-card';
import { AccountRow } from '@/features/account/components/account-row';

/** Saved sessions, data-use policy, and the About page. Only About is available today. */
export function AccountDataSection() {
  return (
    <AccountListCard title="DATA & SESSIONS">
      <AccountRow
        icon="history"
        title="History & images"
        subtitle="Review or delete saved sessions"
      />
      <AccountRow
        icon="fileText"
        title="Data use & privacy"
        subtitle="How images and messages are processed"
      />
      <AccountRow
        icon="info"
        title="About SkinAI"
        subtitle="Learn more about how SkinAI works"
        onPress={() => router.push('/about')}
      />
    </AccountListCard>
  );
}
