import { router } from 'expo-router';

import { NoticeCard } from '@/components/ui/notice-card';
import { PillButton } from '@/components/ui/pill-button';
import { ScreenHeader } from '@/components/ui/screen-header';
import { ScreenScrollView } from '@/components/ui/screen-scroll-view';
import { INTAKE_COPY } from '@/features/analysis/constants';

type IntakeUnavailableProps = { reason: 'signed_out' | 'no_photo' };

/** Shown instead of the intake when there is no session or no photo to analyze. */
export function IntakeUnavailable({ reason }: IntakeUnavailableProps) {
  const signedOut = reason === 'signed_out';
  return (
    <ScreenScrollView>
      <ScreenHeader title="IMAGE ANALYSIS" onBack={() => router.back()} />
      <NoticeCard title={signedOut ? INTAKE_COPY.signedOutTitle : INTAKE_COPY.noPhotoTitle}>
        {signedOut ? INTAKE_COPY.signedOutBody : INTAKE_COPY.noPhotoBody}
      </NoticeCard>
      <PillButton
        label={signedOut ? INTAKE_COPY.signIn : INTAKE_COPY.choosePhoto}
        icon="arrowRight"
        onPress={() => (signedOut ? router.push('/login') : router.replace('/scan'))}
      />
    </ScreenScrollView>
  );
}
