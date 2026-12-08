import { router } from 'expo-router';

import { AccountListCard } from '@/features/account/components/account-list-card';
import { AccountRow } from '@/features/account/components/account-row';

/** Saved analyses, the data notice, and the About page. */
export function AccountDataSection() {
  return (
    <AccountListCard title="DATA & SESSIONS">
      <AccountRow
        icon="history"
        title="History & images"
        subtitle="Review or delete saved analyses"
        onPress={() => router.push('/history')}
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
