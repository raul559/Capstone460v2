import type { Session } from '@supabase/supabase-js';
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
  const [state, setState] = useState(() =>
    client ? { status: 'loading' as const, email: null } : toValue(null),
  );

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

  const value = useMemo(() => ({ ...state, isAvailable: client !== null }), [state, client]);

  return <AuthSessionContext.Provider value={value}>{children}</AuthSessionContext.Provider>;
}

export function useAuthSession(): AuthSessionValue {
  const context = useContext(AuthSessionContext);
  if (!context) {
    throw new Error('useAuthSession must be used inside AuthSessionProvider');
  }
  return context;
}
