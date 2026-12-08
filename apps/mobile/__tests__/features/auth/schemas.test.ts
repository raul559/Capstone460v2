import { AUTH_VALIDATION, PASSWORD_MIN_LENGTH } from '@/features/auth/constants';
import { changePasswordSchema, registerSchema, signInSchema } from '@/features/auth/schemas';
import { NAME_MAX_LENGTH, NAME_TOO_LONG_MESSAGE } from '@/utils/profile-name-schema';

const VALID_REGISTRATION = {
  firstName: '',
  lastName: '',
  email: 'ada@example.com',
  password: 'a'.repeat(PASSWORD_MIN_LENGTH),
  confirmPassword: 'a'.repeat(PASSWORD_MIN_LENGTH),
};

function firstError(result: { success: boolean; error?: { issues: { message: string }[] } }) {
  return result.error?.issues[0]?.message;
}

describe('signInSchema', () => {
  it('trims and lower-cases the email before validating it', () => {
    const result = signInSchema.parse({ email: '  Ada@Example.COM ', password: 'x' });

    expect(result.email).toBe('ada@example.com');
  });

  it('rejects an invalid email with a user-facing message', () => {
    const result = signInSchema.safeParse({ email: 'not-an-email', password: 'x' });

    expect(firstError(result)).toBe(AUTH_VALIDATION.invalidEmail);
  });

  it('requires a password', () => {
    const result = signInSchema.safeParse({ email: 'ada@example.com', password: '' });

    expect(firstError(result)).toBe(AUTH_VALIDATION.passwordRequired);
  });
});

describe('registerSchema', () => {
  it('accepts a registration without names and turns blank names into undefined', () => {
    const result = registerSchema.parse({ ...VALID_REGISTRATION, firstName: '   ' });

    expect(result.firstName).toBeUndefined();
    expect(result.lastName).toBeUndefined();
  });

  it('keeps trimmed names when given', () => {
    const result = registerSchema.parse({ ...VALID_REGISTRATION, firstName: ' Ada ' });

    expect(result.firstName).toBe('Ada');
  });

  it('rejects names longer than the database allows', () => {
    const result = registerSchema.safeParse({
      ...VALID_REGISTRATION,
      lastName: 'x'.repeat(NAME_MAX_LENGTH + 1),
    });

    expect(firstError(result)).toBe(NAME_TOO_LONG_MESSAGE);
  });

  it('rejects a short password', () => {
    const short = 'a'.repeat(PASSWORD_MIN_LENGTH - 1);
    const result = registerSchema.safeParse({
      ...VALID_REGISTRATION,
      password: short,
      confirmPassword: short,
    });

    expect(firstError(result)).toBe(AUTH_VALIDATION.passwordTooShort);
  });

  it('reports mismatched passwords on the confirmation field', () => {
    const result = registerSchema.safeParse({ ...VALID_REGISTRATION, confirmPassword: 'different1' });

    expect(result.success).toBe(false);
    expect(result.error?.issues[0]?.path).toEqual(['confirmPassword']);
    expect(firstError(result)).toBe(AUTH_VALIDATION.passwordsDiffer);
  });
});

describe('changePasswordSchema', () => {
  const VALID = {
    currentPassword: 'old-password',
    newPassword: 'new-password-1',
    confirmPassword: 'new-password-1',
  };

  it('accepts a different, long-enough, confirmed new password', () => {
    expect(changePasswordSchema.safeParse(VALID).success).toBe(true);
  });

  it('rejects reusing the current password', () => {
    const result = changePasswordSchema.safeParse({
      ...VALID,
      newPassword: 'old-password',
      confirmPassword: 'old-password',
    });

    expect(result.error?.issues[0]?.path).toEqual(['newPassword']);
    expect(firstError(result)).toBe(AUTH_VALIDATION.passwordUnchanged);
  });

  it('rejects a mismatched confirmation', () => {
    const result = changePasswordSchema.safeParse({ ...VALID, confirmPassword: 'other-password' });

    expect(result.error?.issues[0]?.path).toEqual(['confirmPassword']);
  });
});
