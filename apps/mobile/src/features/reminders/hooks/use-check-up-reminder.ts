import { useEffect, useState } from 'react';

import {
  getReminderInterval,
  isReminderSupported,
  setReminderInterval,
} from '@/features/reminders/services/reminder-scheduler';
import type { ReminderErrorCode, ReminderInterval } from '@/features/reminders/types';

/** The device's check-up reminder: current choice, and changing it with explicit outcomes. */
export function useCheckUpReminder() {
  const [interval, setIntervalState] = useState<ReminderInterval>('off');
  const [isLoading, setIsLoading] = useState(isReminderSupported);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<ReminderErrorCode>();
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (!isReminderSupported) return;
    getReminderInterval()
      .then(setIntervalState)
      .catch(() => setError('failed'))
      .finally(() => setIsLoading(false));
  }, []);

  async function choose(next: ReminderInterval) {
    setIsSaving(true);
    setError(undefined);
    setSaved(false);
    const result = await setReminderInterval(next);
    setIsSaving(false);

    if (!result.ok) {
      setError(result.error);
      return;
    }
    setIntervalState(next);
    setSaved(true);
  }

  return { interval, choose, isLoading, isSaving, error, saved, isSupported: isReminderSupported };
}
