import { NoticeCard } from '@/components/ui/notice-card';
import { PillButton } from '@/components/ui/pill-button';
import { INTAKE_COPY, REQUIRED_SYMPTOM_LABELS } from '@/features/analysis/constants';
import type { IntakeResult } from '@/features/analysis/utils/intake-from-answers';

type SubmitAnalysisCardProps = {
  intake: IntakeResult;
  isSubmitting: boolean;
  errorMessage: string | null;
  onSubmit: () => void;
};

/** End of the intake: lists any required answers still missing, then submits. */
export function SubmitAnalysisCard({
  intake,
  isSubmitting,
  errorMessage,
  onSubmit,
}: SubmitAnalysisCardProps) {
  return (
    <>
      {intake.ok ? null : (
        <NoticeCard title={INTAKE_COPY.missingTitle}>
          {[INTAKE_COPY.missingBody, ...intake.missing.map((id) => `• ${REQUIRED_SYMPTOM_LABELS[id]}`)].join('\n')}
        </NoticeCard>
      )}

      {errorMessage ? (
        <NoticeCard title={INTAKE_COPY.failedTitle} tone="danger">
          {errorMessage}
        </NoticeCard>
      ) : null}

      <PillButton
        label={isSubmitting ? INTAKE_COPY.submitting : INTAKE_COPY.submit}
        icon="arrowRight"
        disabled={!intake.ok}
        loading={isSubmitting}
        onPress={onSubmit}
      />
    </>
  );
}
