import type { Session } from '@supabase/supabase-js';
import { useQueryClient } from '@tanstack/react-query';
import { createContext, type ReactNode, useContext, useEffect, useMemo, useState } from 'react';
import { AppState, Platform } from 'react-native';

import { supabaseAuthClient } from '@/features/auth/services/supabase-auth-client';

type AuthSessionStatus = 'loading' | 'signed_out' | 'signed_in';

type AuthSessionValue = {
  status: AuthSessionStatus;
  /** Shown on the account screen; tokens are never exposed to UI code. */
  email: string | null;
  /** False when Supabase is not configured, so screens can explain why. */
  isAvailable: boolean;
  /** Current access token for API calls, refreshed if needed; null when signed out. */
  getAccessToken: () => Promise<string | null>;
};

const AuthSessionContext = createContext<AuthSessionValue | null>(null);

function toValue(session: Session | null): Pick<AuthSessionValue, 'status' | 'email'> {
  return session
    ? { status: 'signed_in', email: session.user.email ?? null }
    : { status: 'signed_out', email: null };
}

/** Tracks the signed-in session and keeps it fresh while the app is in the foreground. */
export function AuthSessionProvider({ children }: { children: ReactNode }) {
  const client = supabaseAuthClient;
  const queryClient = useQueryClient();
  const [state, setState] = useState(() =>
    client ? { status: 'loading' as const, email: null } : toValue(null),
  );

  // Never show one person's cached account data to the next person on this device.
  useEffect(() => {
    if (state.status === 'signed_out') queryClient.clear();
  }, [state.status, queryClient]);

  useEffect(() => {
    if (!client) return undefined;

    client.auth.getSession().then(({ data }) => setState(toValue(data.session)));
    const { data: listener } = client.auth.onAuthStateChange((_event, session) =>
      setState(toValue(session)),
    );

    // Refresh tokens only while the app is active (Supabase guidance for mobile).
    const appStateListener =
      Platform.OS === 'web'
        ? null
        : AppState.addEventListener('change', (appState) => {
            if (appState === 'active') client.auth.startAutoRefresh();
            else client.auth.stopAutoRefresh();
          });

    return () => {
      listener.subscription.unsubscribe();
      appStateListener?.remove();
    };
  }, [client]);

  const value = useMemo(
    () => ({
      ...state,
      isAvailable: client !== null,
      getAccessToken: async () => {
        if (!client) return null;
        const { data } = await client.auth.getSession();
        return data.session?.access_token ?? null;
      },
    }),
    [state, client],
  );

  return <AuthSessionContext.Provider value={value}>{children}</AuthSessionContext.Provider>;
}

export function useAuthSession(): AuthSessionValue {
  const context = useContext(AuthSessionContext);
  if (!context) {
    throw new Error('useAuthSession must be used inside AuthSessionProvider');
  }
  return context;
}
