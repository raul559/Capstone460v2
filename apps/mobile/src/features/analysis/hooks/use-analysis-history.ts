import { useInfiniteQuery } from '@tanstack/react-query';

import { analysisHistoryQueryKey, fetchAnalysisPage } from '@/api/analyses';
import { useRequireAccessToken } from '@/hooks/use-require-access-token';
import { useAuthSession } from '@/providers/auth-session';

/** The signed-in user's history, loaded one keyset page at a time. */
export function useAnalysisHistory() {
  const { status } = useAuthSession();
  const requireToken = useRequireAccessToken();

  return useInfiniteQuery({
    queryKey: analysisHistoryQueryKey(),
    enabled: status === 'signed_in',
    initialPageParam: undefined as string | undefined,
    queryFn: async ({ pageParam }) => fetchAnalysisPage(await requireToken(), pageParam),
    getNextPageParam: (lastPage) => lastPage.next_cursor ?? undefined,
  });
}
