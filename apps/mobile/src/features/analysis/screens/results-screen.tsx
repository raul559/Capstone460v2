import { router, useLocalSearchParams } from 'expo-router';

import { PageTitle } from '@/components/ui/page-title';
import { ScreenHeader } from '@/components/ui/screen-header';
import { ScreenScrollView } from '@/components/ui/screen-scroll-view';
import { SavedAnalysisDetails } from '@/features/analysis/components/history/saved-analysis-details';
import { SavedAnalysisStatus } from '@/features/analysis/components/history/saved-analysis-status';
import { AskAboutResultCard } from '@/features/analysis/components/results/ask-about-result-card';
import { ResultActions } from '@/features/analysis/components/results/result-actions';
import { RESULT_COPY as COPY } from '@/features/analysis/constants';
import { useSavedAnalysis } from '@/features/analysis/hooks/use-saved-analysis';

const backToAnalyze = () => router.navigate('/scan');

/**
 * The result of a new analysis, right after submitting. It reads the saved
 * analysis from the server (already cached by the submit), so a reload shows
 * the same result, and a failed analysis is shown as a failure, never a result.
 */
export default function ResultsScreen() {
  const { analysisId, imageUri } = useLocalSearchParams<{ analysisId?: string; imageUri?: string }>();
  const { analysis, image, isValidId } = useSavedAnalysis(analysisId);
  const completed = analysis.data?.status === 'completed';

  return (
    // The bubble opens the chat about this analysis only once it completed.
    <ScreenScrollView
      withBottomInset
      chatParams={completed && analysisId ? { analysisId, imageUri } : undefined}
    >
      <ScreenHeader title={COPY.eyebrow} onBack={backToAnalyze} />
      <PageTitle title={COPY.title} />
      <SavedAnalysisStatus
        isValidId={isValidId}
        isPending={analysis.isPending}
        error={analysis.error}
        onRetry={() => analysis.refetch()}
      />

      {analysis.data ? (
        <>
          <SavedAnalysisDetails
            analysis={analysis.data}
            image={image.data}
            imageFailed={image.isError}
          />
          {completed ? <AskAboutResultCard analysis={analysis.data} imageUri={imageUri} /> : null}
          <ResultActions completed={completed} />
        </>
      ) : null}
    </ScreenScrollView>
  );
}
