import { ApiError } from '@/api/v2-client';
import { ThemedText } from '@/components/themed-text';
import { NoticeCard } from '@/components/ui/notice-card';
import { TextLink } from '@/components/ui/text-link';
import { HISTORY_COPY as COPY } from '@/features/analysis/constants';
import { historyErrorMessage } from '@/features/analysis/utils/history-display';

type Props = {
  isValidId: boolean;
  isPending: boolean;
  error: Error | null;
  onRetry: () => void;
};

/** Everything shown instead of a saved analysis: not found, loading, or an error. */
export function SavedAnalysisStatus({ isValidId, isPending, error, onRetry }: Props) {
  const code = error instanceof ApiError ? error.code : undefined;

  if (!isValidId || code === 'not_found') {
    return <NoticeCard title="Not found">{COPY.notFound}</NoticeCard>;
  }
  if (error) {
    return (
      <>
        <NoticeCard title="Couldn't load this analysis">{historyErrorMessage(code)}</NoticeCard>
        <TextLink label={COPY.retry} onPress={onRetry} />
      </>
    );
  }
  if (isPending) return <ThemedText themeColor="textSecondary">{COPY.loading}</ThemedText>;
  return null;
}
