import { router } from 'expo-router';

import { NoticeCard } from '@/components/ui/notice-card';
import { PageTitle } from '@/components/ui/page-title';
import { PillButton } from '@/components/ui/pill-button';
import { ScreenHeader } from '@/components/ui/screen-header';
import { ScreenScrollView } from '@/components/ui/screen-scroll-view';
import { ChangePasswordSection } from '@/features/auth/components/change-password-section';
import { OtherDevicesSection } from '@/features/auth/components/other-devices-section';
import { PASSWORD_SECURITY_COPY as COPY } from '@/features/auth/constants';
import { useAuthSession } from '@/providers/auth-session';

export default function PasswordSecurityScreen() {
  const { status } = useAuthSession();

  return (
    <ScreenScrollView withBottomInset>
      <ScreenHeader title={COPY.eyebrow} />
      <PageTitle title={COPY.title} description={COPY.description} />

      {status === 'signed_out' ? (
        <>
          <NoticeCard title={COPY.signedOutTitle}>{COPY.signedOutBody}</NoticeCard>
          <PillButton label="Sign in" icon="arrowRight" onPress={() => router.replace('/login')} />
        </>
      ) : null}

      {status === 'signed_in' ? (
        <>
          <ChangePasswordSection />
          <OtherDevicesSection />
        </>
      ) : null}
    </ScreenScrollView>
  );
}
