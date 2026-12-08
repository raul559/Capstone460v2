import { useQuery } from '@tanstack/react-query';
import { z } from 'zod';

import {
  analysisImageQueryKey,
  analysisQueryKey,
  fetchAnalysis,
  fetchAnalysisImage,
} from '@/api/analyses';
import { ApiError } from '@/api/v2-client';
import { useRequireAccessToken } from '@/hooks/use-require-access-token';
import { useAuthSession } from '@/providers/auth-session';

// Signed links last 10 minutes (SIGNED_URL_TTL_SECONDS); refresh well before.
const IMAGE_LINK_FRESH_MS = 5 * 60 * 1000;

const isNotFound = (error: Error) => error instanceof ApiError && error.code === 'not_found';

/** One saved analysis and, when it completed, a short-lived link to its photo. */
export function useSavedAnalysis(id: string | undefined) {
  const { status } = useAuthSession();
  const requireToken = useRequireAccessToken();
  // Route params are client input: only a UUID is ever sent to the API.
  const validId = z.uuid().safeParse(id).success ? (id as string) : undefined;
  const signedIn = status === 'signed_in';

  const analysis = useQuery({
    queryKey: analysisQueryKey(validId ?? 'invalid'),
    enabled: signedIn && validId !== undefined,
    queryFn: async () => fetchAnalysis(await requireToken(), validId as string),
    retry: (count, error) => !isNotFound(error) && count < 2,
  });

  const image = useQuery({
    queryKey: analysisImageQueryKey(validId ?? 'invalid'),
    // A completed analysis always has a stored photo; others never do.
    enabled: signedIn && analysis.data?.status === 'completed',
    queryFn: async () => fetchAnalysisImage(await requireToken(), validId as string),
    staleTime: IMAGE_LINK_FRESH_MS,
    gcTime: IMAGE_LINK_FRESH_MS,
    retry: (count, error) => !isNotFound(error) && count < 2,
  });

  return { analysis, image, isValidId: validId !== undefined };
}
