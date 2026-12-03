import { PageTitle } from '@/components/ui/page-title';
import { ScreenHeader } from '@/components/ui/screen-header';
import { ScreenScrollView } from '@/components/ui/screen-scroll-view';
import { ResultsUnavailable } from '@/features/analysis/components/results/results-unavailable';
import { SkinAnalysisResults } from '@/features/analysis/components/results/skin-analysis-results';
import { useStoredAnalysis } from '@/features/analysis/hooks/use-stored-analysis';

export default function ResultsScreen() {
  const { analysisResult, imageUri, handleBack } = useStoredAnalysis();

  return (
    <ScreenScrollView withBottomInset>
      <ScreenHeader title="RESULT OVERVIEW" onBack={handleBack} />
      <PageTitle title="Your analysis" />

      {analysisResult && imageUri ? (
        <SkinAnalysisResults result={analysisResult} imageUri={imageUri} />
      ) : (
        <ResultsUnavailable />
      )}
    </ScreenScrollView>
  );
}
