import { createClient, type SupabaseClient } from '@supabase/supabase-js';

import { authSessionStorage } from '@/features/auth/services/auth-session-storage';

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
const supabasePublishableKey = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

/**
 * Supabase client used ONLY for authentication (sign up, sign in, sign out,
 * sessions). Never call `.from()`, `.storage`, or `.rpc()` on it: all data goes
 * through the SkinAI API (ADR 0002). Null when the project is not configured,
 * so the app runs without accounts.
 */
export const supabaseAuthClient: SupabaseClient | null =
  supabaseUrl && supabasePublishableKey
    ? createClient(supabaseUrl, supabasePublishableKey, {
        auth: {
          storage: authSessionStorage,
          autoRefreshToken: true,
          persistSession: true,
          // No browser redirects in this app; email confirmation is off in dev.
          detectSessionInUrl: false,
        },
      })
    : null;
