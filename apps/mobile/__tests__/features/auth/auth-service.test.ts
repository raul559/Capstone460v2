import { AuthApiError } from '@supabase/supabase-js';

import { authService } from '@/features/auth/services/auth-service';

const mockAuth = {
  signInWithPassword: jest.fn(),
  signUp: jest.fn(),
  signOut: jest.fn(),
  getSession: jest.fn(),
  updateUser: jest.fn(),
};

// Tests never reach the live Supabase project. The getter defers reading
// mockAuth until a test runs, because jest.mock is hoisted above its declaration.
jest.mock('@/features/auth/services/supabase-auth-client', () => ({
  supabaseAuthClient: {
    get auth() {
      return mockAuth;
    },
  },
}));

const CREDENTIALS = { email: 'ada@example.com', password: 'correct-horse' };

describe('authService (Supabase)', () => {
  beforeEach(() => jest.clearAllMocks());

  it('signs in with email and password only', async () => {
    mockAuth.signInWithPassword.mockResolvedValue({ data: {}, error: null });

    await expect(authService.signIn(CREDENTIALS)).resolves.toEqual({ ok: true });
    expect(mockAuth.signInWithPassword).toHaveBeenCalledWith(CREDENTIALS);
  });

  it('reports wrong credentials with the app error code', async () => {
    mockAuth.signInWithPassword.mockResolvedValue({
      data: {},
      error: new AuthApiError('bad', 400, 'invalid_credentials'),
    });

    await expect(authService.signIn(CREDENTIALS)).resolves.toEqual({
      ok: false,
      error: 'invalid_credentials',
    });
  });

  it('registers without sending names to Supabase', async () => {
    mockAuth.signUp.mockResolvedValue({ data: { session: {} }, error: null });

    await authService.register({ ...CREDENTIALS, firstName: 'Ada', lastName: 'Lovelace' });

    expect(mockAuth.signUp).toHaveBeenCalledWith(CREDENTIALS);
  });

  it('does not report success when sign-up returns no session (email confirmation on)', async () => {
    mockAuth.signUp.mockResolvedValue({ data: { session: null }, error: null });

    await expect(authService.register(CREDENTIALS)).resolves.toEqual({
      ok: false,
      error: 'email_confirmation_required',
    });
  });

  it('turns thrown errors into a safe result instead of crashing', async () => {
    mockAuth.signOut.mockRejectedValue(new Error('unexpected'));

    await expect(authService.signOut()).resolves.toEqual({ ok: false, error: 'unknown' });
  });
});

describe('authService.changePassword', () => {
  const CHANGE = { currentPassword: 'old-password', newPassword: 'new-password-1' };

  beforeEach(() => {
    jest.clearAllMocks();
    mockAuth.getSession.mockResolvedValue({
      data: { session: { user: { email: 'ada@example.com' } } },
    });
  });

  it('re-checks the current password with the session email, then updates it', async () => {
    mockAuth.signInWithPassword.mockResolvedValue({ data: {}, error: null });
    mockAuth.updateUser.mockResolvedValue({ data: {}, error: null });

    await expect(authService.changePassword(CHANGE)).resolves.toEqual({ ok: true });
    expect(mockAuth.signInWithPassword).toHaveBeenCalledWith({
      email: 'ada@example.com',
      password: 'old-password',
    });
    expect(mockAuth.updateUser).toHaveBeenCalledWith({ password: 'new-password-1' });
  });

  it('never changes the password when the current password is wrong', async () => {
    mockAuth.signInWithPassword.mockResolvedValue({
      data: {},
      error: new AuthApiError('bad', 400, 'invalid_credentials'),
    });

    await expect(authService.changePassword(CHANGE)).resolves.toEqual({
      ok: false,
      error: 'wrong_current_password',
    });
    expect(mockAuth.updateUser).not.toHaveBeenCalled();
  });

  it('requires a signed-in session', async () => {
    mockAuth.getSession.mockResolvedValue({ data: { session: null } });

    await expect(authService.changePassword(CHANGE)).resolves.toEqual({
      ok: false,
      error: 'not_signed_in',
    });
    expect(mockAuth.signInWithPassword).not.toHaveBeenCalled();
  });

  it.each([
    ['same_password', 'same_password'],
    ['weak_password', 'weak_password'],
    ['reauthentication_needed', 'reauthentication_needed'],
  ])('reports the provider error %s as %s', async (providerCode, expected) => {
    mockAuth.signInWithPassword.mockResolvedValue({ data: {}, error: null });
    mockAuth.updateUser.mockResolvedValue({
      data: {},
      error: new AuthApiError('rejected', 422, providerCode),
    });

    await expect(authService.changePassword(CHANGE)).resolves.toEqual({
      ok: false,
      error: expected,
    });
  });
});

describe('authService.signOutOtherDevices', () => {
  it('signs out every session except this one', async () => {
    mockAuth.signOut.mockResolvedValue({ error: null });

    await expect(authService.signOutOtherDevices()).resolves.toEqual({ ok: true });
    expect(mockAuth.signOut).toHaveBeenCalledWith({ scope: 'others' });
  });
});
