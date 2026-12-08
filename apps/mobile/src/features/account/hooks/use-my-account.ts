import { useQuery } from '@tanstack/react-query';

import { fetchMyAccount, MY_ACCOUNT_QUERY_KEY } from '@/api/me';
import { ApiError } from '@/api/v2-client';
import { useAuthSession } from '@/providers/auth-session';

/** The signed-in user's API account (names, role). Disabled while signed out. */
export function useMyAccount() {
  const { status, getAccessToken } = useAuthSession();

  return useQuery({
    queryKey: MY_ACCOUNT_QUERY_KEY,
    enabled: status === 'signed_in',
    queryFn: async () => {
      const token = await getAccessToken();
      if (!token) throw new ApiError('unauthorized');
      return fetchMyAccount(token);
    },
  });
}
