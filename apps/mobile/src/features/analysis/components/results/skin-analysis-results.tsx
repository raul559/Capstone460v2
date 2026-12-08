import { AnalyzedImageCard } from '@/features/analysis/components/results/analyzed-image-card';
import { ClinicalNoticeCard } from '@/features/analysis/components/results/clinical-notice-card';
import { OtherPredictionsCard } from '@/features/analysis/components/results/other-predictions-card';
import { PrimaryFindingCard } from '@/features/analysis/components/results/primary-finding-card';
import { ResultActions } from '@/features/analysis/components/results/result-actions';
import type { SkinAnalysisResult } from '@/types/skin-analysis';

type Props = {
  result: SkinAnalysisResult;
  imageUri: string;
};

/** The result sections, in order. The screen provides the frame and spacing. */
export function SkinAnalysisResults({ result, imageUri }: Props) {
  const [primary, ...otherPredictions] = result.top_predictions;

  return (
    <>
      <AnalyzedImageCard imageUri={imageUri} />

      {primary && (
        <PrimaryFindingCard prediction={primary} riskScore={result.risk_score} />
      )}

      <ClinicalNoticeCard />

      {otherPredictions.length > 0 && (
        <OtherPredictionsCard predictions={otherPredictions} />
      )}

      <ResultActions imageUri={imageUri} />
    </>
  );
}
