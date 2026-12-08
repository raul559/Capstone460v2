import { supabaseAuthClient } from '@/features/auth/services/supabase-auth-client';
import type { AuthResult, AuthService, RegisterRequest } from '@/features/auth/types';
import { toAuthErrorCode } from '@/features/auth/utils/to-auth-error-code';

const UNAVAILABLE: AuthResult = { ok: false, error: 'auth_unavailable' };
const SUCCESS: AuthResult = { ok: true };

async function runAuthCall(call: () => Promise<{ error: unknown }>): Promise<AuthResult> {
  try {
    const { error } = await call();
    return error ? { ok: false, error: toAuthErrorCode(error) } : SUCCESS;
  } catch (thrown) {
    return { ok: false, error: toAuthErrorCode(thrown) };
  }
}

/**
 * Supabase Auth behind the app's AuthService boundary. Credentials go only to
 * Supabase Auth over HTTPS; nothing here stores or logs them. When Supabase is
 * not configured, every call reports that accounts are unavailable.
 */
export const authService: AuthService = {
  signIn: async ({ email, password }) => {
    const client = supabaseAuthClient;
    if (!client) return UNAVAILABLE;
    return runAuthCall(() => client.auth.signInWithPassword({ email, password }));
  },

  // First and last name are not sent to Supabase: they are saved to the API's
  // user_profiles table once the API's /me endpoint exists (slice 3, DATA_MODEL.md).
  register: async ({ email, password }: RegisterRequest) => {
    const client = supabaseAuthClient;
    if (!client) return UNAVAILABLE;

    try {
      const { data, error } = await client.auth.signUp({ email, password });
      if (error) return { ok: false, error: toAuthErrorCode(error) };
      // With email confirmation on, Supabase creates the user but no session.
      return data.session ? SUCCESS : { ok: false, error: 'email_confirmation_required' };
    } catch (thrown) {
      return { ok: false, error: toAuthErrorCode(thrown) };
    }
  },

  signOut: async () => {
    const client = supabaseAuthClient;
    if (!client) return UNAVAILABLE;
    return runAuthCall(() => client.auth.signOut());
  },

  changePassword: async ({ currentPassword, newPassword }) => {
    const client = supabaseAuthClient;
    if (!client) return UNAVAILABLE;

    // The email comes from this device's session, never from the form, so the
    // check can only confirm the signed-in user's own password.
    let email: string | undefined;
    try {
      email = (await client.auth.getSession()).data.session?.user.email;
    } catch (thrown) {
      return { ok: false, error: toAuthErrorCode(thrown) };
    }
    if (!email) return { ok: false, error: 'not_signed_in' };

    const recheck = await runAuthCall(() =>
      client.auth.signInWithPassword({ email, password: currentPassword }),
    );
    if (!recheck.ok) {
      return recheck.error === 'invalid_credentials'
        ? { ok: false, error: 'wrong_current_password' }
        : recheck;
    }
    return runAuthCall(() => client.auth.updateUser({ password: newPassword }));
  },

  signOutOtherDevices: async () => {
    const client = supabaseAuthClient;
    if (!client) return UNAVAILABLE;
    return runAuthCall(() => client.auth.signOut({ scope: 'others' }));
  },
};
