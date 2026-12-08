import { useRef } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';

import {
  analysisHistoryQueryKey,
  analysisQueryKey,
  createAnalysis,
  type AnalysisDetail,
  type AnalysisIntake,
} from '@/api/analyses';
import { useRequireAccessToken } from '@/hooks/use-require-access-token';
import { getImageUploadFile } from '@/utils/image-upload-file';
import { newUuid } from '@/utils/new-uuid';

/**
 * Uploads one photo with its intake. Retrying the same photo and answers reuses
 * the idempotency key, so a request that reached the server but lost its
 * response returns the saved analysis instead of creating a second one.
 */
export function useSubmitAnalysis(imageUri: string, onSaved: (analysis: AnalysisDetail) => void) {
  const queryClient = useQueryClient();
  const requireToken = useRequireAccessToken();
  const keyRef = useRef<{ fingerprint: string; key: string } | null>(null);

  function idempotencyKeyFor(intake: AnalysisIntake): string {
    const fingerprint = JSON.stringify([imageUri, intake]);
    if (keyRef.current?.fingerprint !== fingerprint) {
      keyRef.current = { fingerprint, key: newUuid() };
    }
    return keyRef.current.key;
  }

  const mutation = useMutation({
    mutationFn: async (intake: AnalysisIntake) => {
      const photo = { uri: imageUri, ...getImageUploadFile(imageUri) };
      return createAnalysis(await requireToken(), photo, intake, idempotencyKeyFor(intake));
    },
    onSuccess: async (analysis) => {
      queryClient.setQueryData(analysisQueryKey(analysis.id), analysis);
      await queryClient.invalidateQueries({ queryKey: analysisHistoryQueryKey() });
      onSaved(analysis);
    },
  });

  return {
    submit: mutation.mutate,
    isSubmitting: mutation.isPending,
    error: mutation.error,
    reset: mutation.reset,
  };
}
