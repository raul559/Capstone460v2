import { AuthApiError, AuthRetryableFetchError } from '@supabase/supabase-js';

import { toAuthErrorCode } from '@/features/auth/utils/to-auth-error-code';

function apiError(code: string) {
  return new AuthApiError('provider message', 400, code);
}

describe('toAuthErrorCode', () => {
  it.each([
    ['invalid_credentials', 'invalid_credentials'],
    ['user_already_exists', 'email_in_use'],
    ['email_exists', 'email_in_use'],
    ['weak_password', 'weak_password'],
    ['email_not_confirmed', 'email_confirmation_required'],
  ])('maps the provider code %s to %s', (providerCode, expected) => {
    expect(toAuthErrorCode(apiError(providerCode))).toBe(expected);
  });

  it('treats retryable fetch failures as network errors', () => {
    expect(toAuthErrorCode(new AuthRetryableFetchError('offline', 0))).toBe('network');
  });

  it('falls back to unknown for unrecognized provider codes and non-auth errors', () => {
    expect(toAuthErrorCode(apiError('something_new'))).toBe('unknown');
    expect(toAuthErrorCode(new Error('boom'))).toBe('unknown');
  });
});
