import { Linking, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Card } from '@/components/ui/card';
import { NoticeCard } from '@/components/ui/notice-card';
import { PageTitle } from '@/components/ui/page-title';
import { ScreenHeader } from '@/components/ui/screen-header';
import { ScreenScrollView } from '@/components/ui/screen-scroll-view';
import { SectionLabel } from '@/components/ui/section-label';
import { TextLink } from '@/components/ui/text-link';
import { ReminderOption } from '@/features/reminders/components/reminder-option';
import {
  NOTIFICATIONS_COPY as COPY,
  REMINDER_ERROR_MESSAGES,
  REMINDER_OPTIONS,
} from '@/features/reminders/constants';
import { useCheckUpReminder } from '@/features/reminders/hooks/use-check-up-reminder';

export default function NotificationsScreen() {
  const { interval, choose, isLoading, isSaving, error, saved, isSupported } = useCheckUpReminder();

  return (
    <ScreenScrollView withBottomInset>
      <ScreenHeader title={COPY.eyebrow} />
      <PageTitle title={COPY.title} description={COPY.description} />

      {!isSupported ? (
        <NoticeCard title={COPY.errorTitle}>{REMINDER_ERROR_MESSAGES.unsupported}</NoticeCard>
      ) : null}

      {isSupported && isLoading ? (
        <ThemedText themeColor="textSecondary">{COPY.loading}</ThemedText>
      ) : null}

      {isSupported && !isLoading ? (
        <>
          <SectionLabel label={COPY.optionsLabel} />
          <View accessibilityRole="radiogroup" accessibilityLabel={COPY.title}>
            <Card variant="panel">
              {REMINDER_OPTIONS.map((option) => (
                <ReminderOption
                  key={option.value}
                  label={option.label}
                  selected={option.value === interval}
                  disabled={isSaving}
                  onPress={() => choose(option.value)}
                />
              ))}
            </Card>
          </View>
        </>
      ) : null}

      {error && error !== 'unsupported' ? (
        <NoticeCard title={COPY.errorTitle}>{REMINDER_ERROR_MESSAGES[error]}</NoticeCard>
      ) : null}
      {error === 'permission_denied' ? (
        <TextLink label={COPY.openSettings} onPress={() => Linking.openSettings()} />
      ) : null}
      {saved ? <NoticeCard title={COPY.successTitle}>{COPY.saved}</NoticeCard> : null}

      <ThemedText themeColor="textSecondary">{COPY.disclaimer}</ThemedText>
    </ScreenScrollView>
  );
}
