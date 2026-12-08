import { useQuery } from '@tanstack/react-query';

import {
  fetchMyData,
  fetchPrivacyNotice,
  MY_DATA_QUERY_KEY,
  PRIVACY_NOTICE_QUERY_KEY,
} from '@/api/privacy';
import { ApiError } from '@/api/v2-client';
import { useAuthSession } from '@/providers/auth-session';

// The notice changes only with a new version, so it can be cached longer.
const NOTICE_STALE_MS = 60 * 60 * 1000;

/** The public data notice, loaded from the API (the single source of truth). */
export function usePrivacyNotice() {
  return useQuery({
    queryKey: PRIVACY_NOTICE_QUERY_KEY,
    queryFn: fetchPrivacyNotice,
    staleTime: NOTICE_STALE_MS,
  });
}

/** The signed-in user's data inventory; disabled while signed out. */
export function useMyData() {
  const { status, getAccessToken } = useAuthSession();

  return useQuery({
    queryKey: MY_DATA_QUERY_KEY,
    enabled: status === 'signed_in',
    queryFn: async () => {
      const token = await getAccessToken();
      if (!token) throw new ApiError('unauthorized');
      return fetchMyData(token);
    },
  });
}
