import { router } from 'expo-router';

import { Card } from '@/components/ui/card';
import { LearningNoticeCard } from '@/components/ui/learning-notice-card';
import { PageTitle } from '@/components/ui/page-title';
import { PillButton } from '@/components/ui/pill-button';
import { ScreenHeader } from '@/components/ui/screen-header';
import { ScreenScrollView } from '@/components/ui/screen-scroll-view';
import { SectionHeading } from '@/components/ui/section-heading';
import { HISTORY_COPY as COPY } from '@/features/analysis/constants';
import { HistoryList } from '@/features/analysis/components/history/history-list';
import { useAuthSession } from '@/providers/auth-session';

/** Account > History & images: the signed-in user's saved analyses. */
export default function HistoryScreen() {
  const { status } = useAuthSession();

  return (
    <ScreenScrollView withBottomInset>
      <ScreenHeader title={COPY.eyebrow} />
      <PageTitle title={COPY.title} description={COPY.description} />

      {status === 'signed_in' ? <HistoryList /> : null}
      {status === 'signed_out' ? (
        <Card>
          <SectionHeading title={COPY.signedOutTitle} description={COPY.signedOutBody} />
          <PillButton label={COPY.signIn} icon="arrowRight" onPress={() => router.push('/login')} />
        </Card>
      ) : null}

      <LearningNoticeCard />
    </ScreenScrollView>
  );
}
