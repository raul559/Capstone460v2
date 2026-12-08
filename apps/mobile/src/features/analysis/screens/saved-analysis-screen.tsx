import { router, useLocalSearchParams } from 'expo-router';

import { NoticeCard } from '@/components/ui/notice-card';
import { PageTitle } from '@/components/ui/page-title';
import { ScreenHeader } from '@/components/ui/screen-header';
import { ScreenScrollView } from '@/components/ui/screen-scroll-view';
import { TextLink } from '@/components/ui/text-link';
import { HISTORY_COPY as COPY } from '@/features/analysis/constants';
import { AskAboutResultCard } from '@/features/analysis/components/results/ask-about-result-card';
import { SavedAnalysisDetails } from '@/features/analysis/components/history/saved-analysis-details';
import { SavedAnalysisStatus } from '@/features/analysis/components/history/saved-analysis-status';
import { useDeleteAnalysis } from '@/features/analysis/hooks/use-delete-analysis';
import { useSavedAnalysis } from '@/features/analysis/hooks/use-saved-analysis';
import { formatAnalysisDate } from '@/features/analysis/utils/history-display';

const backToHistory = () => router.replace('/history');

/** One saved analysis from history, with its photo and a delete action. */
export default function SavedAnalysisScreen() {
  const { analysisId: id } = useLocalSearchParams<{ analysisId: string }>();
  const { analysis, image, isValidId } = useSavedAnalysis(id);
  const remove = useDeleteAnalysis(id ?? '', backToHistory);
  const completed = analysis.data?.status === 'completed';

  return (
    <ScreenScrollView withBottomInset chatParams={completed && id ? { analysisId: id } : undefined}>
      <ScreenHeader title={COPY.detailEyebrow} onBack={backToHistory} />
      <SavedAnalysisStatus
        isValidId={isValidId}
        isPending={analysis.isPending}
        error={analysis.error}
        onRetry={() => analysis.refetch()}
      />

      {analysis.data ? (
        <>
          <PageTitle title={formatAnalysisDate(analysis.data.created_at)} />
          <SavedAnalysisDetails
            analysis={analysis.data}
            image={image.data}
            imageFailed={image.isError}
          />
          {completed ? <AskAboutResultCard analysis={analysis.data} /> : null}
          {remove.failed ? <NoticeCard title={COPY.delete}>{COPY.deleteFailed}</NoticeCard> : null}
          <TextLink
            label={remove.isDeleting ? COPY.deleting : COPY.delete}
            onPress={remove.isDeleting ? () => undefined : remove.confirmAndDelete}
          />
        </>
      ) : null}
    </ScreenScrollView>
  );
}
