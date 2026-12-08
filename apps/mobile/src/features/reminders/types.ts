export type ReminderInterval = 'off' | 'two_weeks' | 'monthly' | 'quarterly';

export type ReminderErrorCode = 'permission_denied' | 'unsupported' | 'failed';

export type ReminderResult = { ok: true } | { ok: false; error: ReminderErrorCode };
