import { useMutation, useQueryClient } from '@tanstack/react-query';

import { analysisHistoryQueryKey, analysisQueryKey, deleteAnalysis } from '@/api/analyses';
import { HISTORY_COPY } from '@/features/analysis/constants';
import { useRequireAccessToken } from '@/hooks/use-require-access-token';
import { confirmDestructive } from '@/utils/confirm-destructive';

/** Asks for confirmation, deletes, then drops the cached copy and refreshes history. */
export function useDeleteAnalysis(id: string, onDeleted: () => void) {
  const queryClient = useQueryClient();
  const requireToken = useRequireAccessToken();

  const mutation = useMutation({
    mutationFn: async () => deleteAnalysis(await requireToken(), id),
    onSuccess: async () => {
      queryClient.removeQueries({ queryKey: analysisQueryKey(id) });
      await queryClient.invalidateQueries({ queryKey: analysisHistoryQueryKey() });
      onDeleted();
    },
  });

  async function confirmAndDelete() {
    const confirmed = await confirmDestructive({
      title: HISTORY_COPY.deleteConfirmTitle,
      message: HISTORY_COPY.deleteConfirmBody,
      confirmLabel: 'Delete',
    });
    if (confirmed) mutation.mutate();
  }

  return { confirmAndDelete, isDeleting: mutation.isPending, failed: mutation.isError };
}
