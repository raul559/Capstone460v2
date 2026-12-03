import { NoticeCard } from '@/components/ui/notice-card';
import { PillButton } from '@/components/ui/pill-button';
import { SectionHeading } from '@/components/ui/section-heading';
import { SectionLabel } from '@/components/ui/section-label';
import { AUTH_NOTICE_TITLE, PASSWORD_SECURITY_COPY as COPY } from '@/features/auth/constants';
import { useSignOutOtherDevices } from '@/features/auth/hooks/use-sign-out-other-devices';

/** Signs out every other session while keeping this device signed in. */
export function OtherDevicesSection() {
  const { signOutOthers, isPending, error, done } = useSignOutOtherDevices();

  return (
    <>
      <SectionLabel label={COPY.devicesHeading.toUpperCase()} />
      <SectionHeading title={COPY.devicesSubmit} description={COPY.devicesDescription} />

      {error ? <NoticeCard title={AUTH_NOTICE_TITLE}>{error}</NoticeCard> : null}
      {done ? <NoticeCard title={COPY.successTitle}>{COPY.devicesDone}</NoticeCard> : null}

      <PillButton
        label={COPY.devicesSubmit}
        icon="logOut"
        loading={isPending}
        onPress={signOutOthers}
      />
    </>
  );
}
