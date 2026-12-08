import { useCallback } from 'react';

import { ApiError } from '@/api/v2-client';
import { useAuthSession } from '@/providers/auth-session';

/** A function that returns the current access token, or fails as `unauthorized`. */
export function useRequireAccessToken(): () => Promise<string> {
  const { getAccessToken } = useAuthSession();

  return useCallback(async () => {
    const token = await getAccessToken();
    if (!token) throw new ApiError('unauthorized');
    return token;
  }, [getAccessToken]);
}
