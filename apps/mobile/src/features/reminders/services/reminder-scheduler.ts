import * as Notifications from 'expo-notifications';
import { AndroidImportance } from 'expo-notifications';
import { Platform } from 'react-native';

import {
  CHECK_UP_CHANNEL_ID,
  CHECK_UP_REMINDER_ID,
  REMINDER_NOTIFICATION,
  REMINDER_OPTIONS,
} from '@/features/reminders/constants';
import type { ReminderInterval, ReminderResult } from '@/features/reminders/types';

export const isReminderSupported = true;

// Also show a reminder that arrives while the app is open.
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

function isKnownInterval(value: unknown): value is ReminderInterval {
  return REMINDER_OPTIONS.some((option) => option.value === value);
}

/**
 * The reminder currently scheduled on this device. The OS schedule is the only
 * record: nothing is stored in app storage or on the server.
 */
export async function getReminderInterval(): Promise<ReminderInterval> {
  const scheduled = await Notifications.getAllScheduledNotificationsAsync();
  const reminder = scheduled.find((request) => request.identifier === CHECK_UP_REMINDER_ID);
  const interval = reminder?.content.data?.interval;
  return isKnownInterval(interval) ? interval : 'off';
}

async function hasPermission(): Promise<boolean> {
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  if (!current.canAskAgain) return false;
  return (await Notifications.requestPermissionsAsync()).granted;
}

/** Replaces any existing reminder with one repeating at the chosen interval, or turns it off. */
export async function setReminderInterval(interval: ReminderInterval): Promise<ReminderResult> {
  const option = REMINDER_OPTIONS.find((candidate) => candidate.value === interval);

  try {
    if (!option?.seconds) {
      await Notifications.cancelScheduledNotificationAsync(CHECK_UP_REMINDER_ID);
      return { ok: true };
    }
    if (!(await hasPermission())) return { ok: false, error: 'permission_denied' };

    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync(CHECK_UP_CHANNEL_ID, {
        name: REMINDER_NOTIFICATION.channelName,
        importance: AndroidImportance.DEFAULT,
      });
    }
    await Notifications.cancelScheduledNotificationAsync(CHECK_UP_REMINDER_ID);
    await Notifications.scheduleNotificationAsync({
      identifier: CHECK_UP_REMINDER_ID,
      content: {
        title: REMINDER_NOTIFICATION.title,
        body: REMINDER_NOTIFICATION.body,
        data: { interval },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
        seconds: option.seconds,
        repeats: true,
        channelId: CHECK_UP_CHANNEL_ID,
      },
    });
    return { ok: true };
  } catch {
    return { ok: false, error: 'failed' };
  }
}
