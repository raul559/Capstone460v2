import * as Notifications from 'expo-notifications';

import { CHECK_UP_REMINDER_ID, REMINDER_NOTIFICATION } from '@/features/reminders/constants';
import {
  getReminderInterval,
  setReminderInterval,
} from '@/features/reminders/services/reminder-scheduler';

jest.mock('expo-notifications', () => ({
  setNotificationHandler: jest.fn(),
  getAllScheduledNotificationsAsync: jest.fn(),
  getPermissionsAsync: jest.fn(),
  requestPermissionsAsync: jest.fn(),
  cancelScheduledNotificationAsync: jest.fn(),
  scheduleNotificationAsync: jest.fn(),
  setNotificationChannelAsync: jest.fn(),
  AndroidImportance: { DEFAULT: 3 },
  SchedulableTriggerInputTypes: { TIME_INTERVAL: 'timeInterval' },
}));

const mocked = jest.mocked(Notifications);
const TWO_WEEKS_SECONDS = 14 * 24 * 60 * 60;

function permissions(granted: boolean, canAskAgain = true) {
  return { granted, canAskAgain } as Awaited<ReturnType<typeof Notifications.getPermissionsAsync>>;
}

beforeEach(() => jest.clearAllMocks());

describe('setReminderInterval', () => {
  it('turns reminders off by cancelling the scheduled one, without asking permission', async () => {
    await expect(setReminderInterval('off')).resolves.toEqual({ ok: true });

    expect(mocked.cancelScheduledNotificationAsync).toHaveBeenCalledWith(CHECK_UP_REMINDER_ID);
    expect(mocked.getPermissionsAsync).not.toHaveBeenCalled();
    expect(mocked.scheduleNotificationAsync).not.toHaveBeenCalled();
  });

  it('never schedules when notifications are denied and cannot be asked again', async () => {
    mocked.getPermissionsAsync.mockResolvedValue(permissions(false, false));

    await expect(setReminderInterval('two_weeks')).resolves.toEqual({
      ok: false,
      error: 'permission_denied',
    });
    expect(mocked.requestPermissionsAsync).not.toHaveBeenCalled();
    expect(mocked.scheduleNotificationAsync).not.toHaveBeenCalled();
  });

  it('asks for permission once, then replaces any existing reminder', async () => {
    mocked.getPermissionsAsync.mockResolvedValue(permissions(false));
    mocked.requestPermissionsAsync.mockResolvedValue(permissions(true));

    await expect(setReminderInterval('two_weeks')).resolves.toEqual({ ok: true });

    const cancelOrder = mocked.cancelScheduledNotificationAsync.mock.invocationCallOrder[0];
    const scheduleOrder = mocked.scheduleNotificationAsync.mock.invocationCallOrder[0];
    expect(cancelOrder).toBeLessThan(scheduleOrder);
    expect(mocked.scheduleNotificationAsync).toHaveBeenCalledWith(
      expect.objectContaining({
        identifier: CHECK_UP_REMINDER_ID,
        content: expect.objectContaining({ data: { interval: 'two_weeks' } }),
        trigger: expect.objectContaining({ seconds: TWO_WEEKS_SECONDS, repeats: true }),
      }),
    );
  });

  it('keeps health details off the lock screen', async () => {
    mocked.getPermissionsAsync.mockResolvedValue(permissions(true));

    await setReminderInterval('monthly');

    const { content } = mocked.scheduleNotificationAsync.mock.calls[0][0];
    expect(content.title).toBe(REMINDER_NOTIFICATION.title);
    expect(content.body).toBe(REMINDER_NOTIFICATION.body);
    expect(`${content.title} ${content.body}`).not.toMatch(/risk|melanoma|result|lesion|diagnos/i);
  });

  it('reports a failure instead of throwing', async () => {
    mocked.getPermissionsAsync.mockResolvedValue(permissions(true));
    mocked.scheduleNotificationAsync.mockRejectedValue(new Error('native failure'));

    await expect(setReminderInterval('quarterly')).resolves.toEqual({ ok: false, error: 'failed' });
  });
});

describe('getReminderInterval', () => {
  function scheduled(data: Record<string, unknown> | undefined, identifier = CHECK_UP_REMINDER_ID) {
    return [{ identifier, content: { data } }] as unknown as Awaited<
      ReturnType<typeof Notifications.getAllScheduledNotificationsAsync>
    >;
  }

  it('reads the interval of the scheduled reminder', async () => {
    mocked.getAllScheduledNotificationsAsync.mockResolvedValue(scheduled({ interval: 'monthly' }));

    await expect(getReminderInterval()).resolves.toBe('monthly');
  });

  it('treats a missing, foreign, or unrecognized reminder as off', async () => {
    mocked.getAllScheduledNotificationsAsync.mockResolvedValue(scheduled({ interval: 'hourly' }));
    await expect(getReminderInterval()).resolves.toBe('off');

    mocked.getAllScheduledNotificationsAsync.mockResolvedValue(
      scheduled({ interval: 'monthly' }, 'some-other-notification'),
    );
    await expect(getReminderInterval()).resolves.toBe('off');
  });
});
