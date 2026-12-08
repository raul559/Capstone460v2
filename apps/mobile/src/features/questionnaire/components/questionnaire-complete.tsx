import { router } from 'expo-router';

import { NoticeCard } from '@/components/ui/notice-card';
import { PillButton } from '@/components/ui/pill-button';
import { TextLink } from '@/components/ui/text-link';
import { QUESTIONNAIRE_COPY } from '@/features/questionnaire/constants';

type QuestionnaireCompleteProps = {
  onStartOver: () => void;
};

/**
 * End of the last step. No result is computed from the answers: the screen
 * says so plainly and offers the image analysis instead.
 */
export function QuestionnaireComplete({ onStartOver }: QuestionnaireCompleteProps) {
  return (
    <>
      <NoticeCard title={QUESTIONNAIRE_COPY.unavailableTitle}>
        {QUESTIONNAIRE_COPY.unavailableBody}
      </NoticeCard>

      <PillButton
        label={QUESTIONNAIRE_COPY.startImageAnalysisLabel}
        icon="image"
        onPress={() => router.navigate('/scan')}
      />

      <TextLink label={QUESTIONNAIRE_COPY.startOverLabel} onPress={onStartOver} />
    </>
  );
}
