import type { ReminderInterval, ReminderResult } from '@/features/reminders/types';

/** Browsers cannot schedule these local reminders; the web preview says so instead of pretending. */
export const isReminderSupported = false;

export async function getReminderInterval(): Promise<ReminderInterval> {
  return 'off';
}

export async function setReminderInterval(_interval: ReminderInterval): Promise<ReminderResult> {
  return { ok: false, error: 'unsupported' };
}
