import { useQuery } from '@tanstack/react-query';
import { z } from 'zod';

import { analysisQueryKey, fetchAnalysis } from '@/api/analyses';
import { knownCondition, resolveChatContext } from '@/features/assistant/utils/chat-context';
import { useRequireAccessToken } from '@/hooks/use-require-access-token';
import { useAuthSession } from '@/providers/auth-session';

/**
 * Loads what the chat was opened about. An analysis is read from the server
 * under the signed-in account (sharing the result screen's cache), so only the
 * owner's saved result is ever shown; a condition code is checked against the
 * known classes.
 */
export function useChatContext(analysisId: string | undefined, condition: string | undefined) {
  const { status } = useAuthSession();
  const requireToken = useRequireAccessToken();
  const validId = z.uuid().safeParse(analysisId).success ? analysisId : undefined;

  const analysis = useQuery({
    queryKey: analysisQueryKey(validId ?? 'invalid'),
    enabled: status === 'signed_in' && validId !== undefined,
    queryFn: async () => fetchAnalysis(await requireToken(), validId as string),
  });

  return resolveChatContext({
    wantsAnalysis: validId !== undefined,
    analysis: analysis.data,
    condition: knownCondition(condition),
    isPending: analysis.isPending,
    isError: analysis.isError,
    signedOut: status === 'signed_out',
  });
}
