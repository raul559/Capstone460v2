import { ApiError, type ApiErrorCode } from '@/api/v2-client';
import {
  PROFILE_ERROR_MESSAGES,
  personalDetailsSchema,
  profileErrorMessage,
} from '@/features/account/personal-details';
import { NAME_MAX_LENGTH, NAME_TOO_LONG_MESSAGE } from '@/utils/profile-name-schema';

describe('personalDetailsSchema', () => {
  it('trims names and turns blanks into "no name"', () => {
    expect(personalDetailsSchema.parse({ firstName: '  Ada ', lastName: '   ' })).toEqual({
      firstName: 'Ada',
      lastName: undefined,
    });
  });

  it('rejects names longer than the database allows', () => {
    const result = personalDetailsSchema.safeParse({
      firstName: 'x'.repeat(NAME_MAX_LENGTH + 1),
      lastName: '',
    });

    expect(result.success).toBe(false);
    expect(result.error?.issues[0]?.message).toBe(NAME_TOO_LONG_MESSAGE);
  });
});

describe('profileErrorMessage', () => {
  it.each(Object.keys(PROFILE_ERROR_MESSAGES) as ApiErrorCode[])(
    'has a user-safe message for %s',
    (code) => {
      expect(profileErrorMessage(new ApiError(code))).toBe(PROFILE_ERROR_MESSAGES[code]);
    },
  );

  it('never shows the text of unexpected errors', () => {
    expect(profileErrorMessage(new Error('stack trace with internals'))).toBe(
      PROFILE_ERROR_MESSAGES.unknown,
    );
  });
});
