import type { ReminderInterval, ReminderErrorCode } from '@/features/reminders/types';

const SECONDS_PER_DAY = 24 * 60 * 60;

/** One scheduled reminder at a time, replaced whenever the choice changes. */
export const CHECK_UP_REMINDER_ID = 'skin-check-up-reminder';
export const CHECK_UP_CHANNEL_ID = 'check-up-reminders';

export const REMINDER_OPTIONS: readonly {
  value: ReminderInterval;
  label: string;
  /** Seconds between reminders; absent for "off". */
  seconds?: number;
}[] = [
  { value: 'off', label: 'Off' },
  { value: 'two_weeks', label: 'Every 2 weeks', seconds: 14 * SECONDS_PER_DAY },
  { value: 'monthly', label: 'Every month', seconds: 30 * SECONDS_PER_DAY },
  { value: 'quarterly', label: 'Every 3 months', seconds: 90 * SECONDS_PER_DAY },
];

/**
 * Shown on the lock screen, so it stays generic: no lesion, result, or health
 * detail that someone else glancing at the phone could read.
 */
export const REMINDER_NOTIFICATION = {
  title: 'Time for your skin check-up',
  body: 'Open SkinAI to take a new photo and compare.',
  channelName: 'Check-up reminders',
} as const;

export const REMINDER_ERROR_MESSAGES: Record<ReminderErrorCode, string> = {
  permission_denied:
    'Notifications are turned off for SkinAI. Turn them on in your phone settings to get reminders.',
  unsupported: 'Reminders work in the iOS and Android app, not in the web preview.',
  failed: "Couldn't update your reminder. Please try again.",
};

export const NOTIFICATIONS_COPY = {
  eyebrow: 'NOTIFICATIONS',
  title: 'Check-up reminders',
  description:
    'A regular reminder to re-photograph your spot, so you can notice changes over time. Reminders stay on this device.',
  optionsLabel: 'REMIND ME',
  disclaimer:
    'Reminders are not medical advice. See a healthcare professional for any spot that changes, bleeds, or worries you.',
  openSettings: 'Open settings',
  saved: 'Reminder updated.',
  loading: 'Loading your reminder…',
  successTitle: 'Done',
  errorTitle: "Couldn't update reminders",
} as const;
