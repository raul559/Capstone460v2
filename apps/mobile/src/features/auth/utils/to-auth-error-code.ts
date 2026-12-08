import { isAuthError } from '@supabase/supabase-js';

import type { AuthErrorCode } from '@/features/auth/types';

const CODE_BY_PROVIDER_CODE: Record<string, AuthErrorCode> = {
  invalid_credentials: 'invalid_credentials',
  user_already_exists: 'email_in_use',
  email_exists: 'email_in_use',
  weak_password: 'weak_password',
  email_not_confirmed: 'email_confirmation_required',
  same_password: 'same_password',
  reauthentication_needed: 'reauthentication_needed',
  session_not_found: 'not_signed_in',
};

/**
 * Maps any Supabase Auth failure to the app's own error codes, so screens only
 * ever show the user-safe messages in constants.ts, never raw provider text.
 */
export function toAuthErrorCode(error: unknown): AuthErrorCode {
  if (!isAuthError(error)) {
    return 'unknown';
  }
  if (error.name === 'AuthRetryableFetchError' || error.status === 0) {
    return 'network';
  }
  return (error.code && CODE_BY_PROVIDER_CODE[error.code]) || 'unknown';
}
