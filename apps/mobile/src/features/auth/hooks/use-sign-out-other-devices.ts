import { useState } from 'react';

import { AUTH_ERROR_MESSAGES } from '@/features/auth/constants';
import { authService } from '@/features/auth/services/auth-service';

/** Ends every session except this device's, reporting the outcome explicitly. */
export function useSignOutOtherDevices() {
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState<string>();
  const [done, setDone] = useState(false);

  async function signOutOthers() {
    setIsPending(true);
    setError(undefined);
    setDone(false);
    const result = await authService.signOutOtherDevices();
    setIsPending(false);

    if (!result.ok) {
      setError(AUTH_ERROR_MESSAGES[result.error]);
      return;
    }
    setDone(true);
  }

  return { signOutOthers, isPending, error, done };
}
