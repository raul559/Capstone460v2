import { predictionLabels } from '@/features/analysis/utils/prediction-labels';

/**
 * Suggested questions for a completed result. They ask the assistant to
 * explain the finding and next steps; none ask it to re-judge the risk.
 */
export function resultQuestions(topLabel: string | undefined): string[] {
  const finding = topLabel ? predictionLabels[topLabel.toLowerCase()] : undefined;
  return [
    ...(finding ? [`What is ${finding.toLowerCase()}?`] : []),
    'What changes should I watch for?',
    'When should I see a dermatologist?',
  ];
}
