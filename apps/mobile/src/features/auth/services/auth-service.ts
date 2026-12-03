import type { AuthResult, AuthService } from '@/features/auth/types';

const NOT_CONNECTED: AuthResult = { ok: false, error: 'auth_unavailable' };

/**
 * Placeholder until an identity provider is connected (Milestone 6, likely
 * Supabase Auth). It never pretends to sign anyone in: every call reports that
 * accounts are unavailable, and no credentials are stored or sent anywhere.
 */
export const authService: AuthService = {
  signIn: async () => NOT_CONNECTED,
  register: async () => NOT_CONNECTED,
};
