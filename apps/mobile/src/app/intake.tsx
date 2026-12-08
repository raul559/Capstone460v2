import { router, useLocalSearchParams } from 'expo-router';

import { INTAKE_COPY } from '@/features/analysis/constants';
import { IntakeUnavailable } from '@/features/analysis/components/intake/intake-unavailable';
import { SubmitAnalysisCard } from '@/features/analysis/components/intake/submit-analysis-card';
import { useSubmitAnalysis } from '@/features/analysis/hooks/use-submit-analysis';
import { analysisErrorMessage } from '@/features/analysis/utils/analysis-error-message';
import { intakeFromAnswers } from '@/features/analysis/utils/intake-from-answers';
import QuestionnaireScreen from '@/features/questionnaire/screens/questionnaire-screen';
import { useAuthSession } from '@/providers/auth-session';

/**
 * Step two of an analysis: the questionnaire, then upload. Composes the
 * questionnaire feature with the analysis feature's submit step.
 */
export default function IntakeRoute() {
  const { imageUri } = useLocalSearchParams<{ imageUri?: string }>();
  const { status } = useAuthSession();
  // Called before the early returns (hooks always run); it only uploads on submit.
  const submission = useSubmitAnalysis(imageUri ?? '', (analysis) =>
    router.replace({ pathname: '/analysis/[analysisId]', params: { analysisId: analysis.id } }),
  );

  // Wait for the stored session to load rather than flash the sign-in notice.
  if (status === 'loading') return null;
  if (status !== 'signed_in') return <IntakeUnavailable reason="signed_out" />;
  if (!imageUri) return <IntakeUnavailable reason="no_photo" />;

  return (
    <QuestionnaireScreen
      hint={INTAKE_COPY.hint}
      onExit={() => router.back()}
      renderFinish={(answers) => {
        const intake = intakeFromAnswers(answers);
        return (
          <SubmitAnalysisCard
            intake={intake}
            isSubmitting={submission.isSubmitting}
            errorMessage={submission.error ? analysisErrorMessage(submission.error) : null}
            onSubmit={() => {
              if (intake.ok && !submission.isSubmitting) submission.submit(intake.intake);
            }}
          />
        );
      }}
    />
  );
}
