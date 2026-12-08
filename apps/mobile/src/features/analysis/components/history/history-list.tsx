import { router } from 'expo-router';

import { ThemedText } from '@/components/themed-text';
import { NoticeCard } from '@/components/ui/notice-card';
import { TextLink } from '@/components/ui/text-link';
import { ApiError } from '@/api/v2-client';
import { HISTORY_COPY as COPY } from '@/features/analysis/constants';
import { HistoryRow } from '@/features/analysis/components/history/history-row';
import { useAnalysisHistory } from '@/features/analysis/hooks/use-analysis-history';
import { historyErrorMessage } from '@/features/analysis/utils/history-display';

/** The signed-in history: loading, error with retry, empty, or the pages loaded so far. */
export function HistoryList() {
  const history = useAnalysisHistory();

  if (history.isPending) {
    return <ThemedText themeColor="textSecondary">{COPY.loading}</ThemedText>;
  }
  if (history.isError) {
    const code = history.error instanceof ApiError ? history.error.code : undefined;
    return (
      <>
        <NoticeCard title="Couldn't load your history">{historyErrorMessage(code)}</NoticeCard>
        <TextLink label={COPY.retry} onPress={() => history.refetch()} />
      </>
    );
  }

  const analyses = history.data.pages.flatMap((page) => page.items);
  if (analyses.length === 0) {
    return <NoticeCard title={COPY.emptyTitle}>{COPY.emptyBody}</NoticeCard>;
  }

  return (
    <>
      {analyses.map((analysis) => (
        <HistoryRow
          key={analysis.id}
          analysis={analysis}
          onPress={() => router.push({ pathname: '/analysis/[analysisId]', params: { analysisId: analysis.id } })}
        />
      ))}
      {history.hasNextPage ? (
        <TextLink
          label={history.isFetchingNextPage ? COPY.loading : COPY.loadMore}
          onPress={() => history.fetchNextPage()}
        />
      ) : null}
    </>
  );
}
