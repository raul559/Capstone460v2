import { router } from 'expo-router';

import { AccountListCard } from '@/features/account/components/account-list-card';
import { AccountRow } from '@/features/account/components/account-row';

/** Saved sessions, the data notice, and the About page. History is not available yet. */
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
        subtitle="What we collect, why, and your choices"
        onPress={() => router.push('/data-privacy')}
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
