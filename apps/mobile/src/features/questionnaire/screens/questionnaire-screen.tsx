import type { ReactNode } from 'react';
import { StyleSheet } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { LearningNoticeCard } from '@/components/ui/learning-notice-card';
import { PageTitle } from '@/components/ui/page-title';
import { PillButton } from '@/components/ui/pill-button';
import { ScreenHeader } from '@/components/ui/screen-header';
import { ScreenScrollView } from '@/components/ui/screen-scroll-view';
import { FontSize, LineHeight } from '@/constants/theme';
import { QuestionCard } from '@/features/questionnaire/components/question-card';
import { QuestionnaireComplete } from '@/features/questionnaire/components/questionnaire-complete';
import { QuestionnaireProgress } from '@/features/questionnaire/components/questionnaire-progress';
import { QUESTIONNAIRE_COPY } from '@/features/questionnaire/constants';
import { useQuestionnaireFlow } from '@/features/questionnaire/hooks/use-questionnaire-flow';
import type { QuestionnaireAnswers } from '@/features/questionnaire/types';
import { countAnswered } from '@/features/questionnaire/utils/questionnaire-reducer';

type QuestionnaireScreenProps = {
  /** Replaces the default "how to answer" hint, e.g. when some answers are required. */
  hint?: string;
  /** Leaves the flow from its first step (the tab has nowhere to go back to). */
  onExit?: () => void;
  /** Replaces the default end of the last step; receives the current answers. */
  renderFinish?: (answers: QuestionnaireAnswers) => ReactNode;
};

/**
 * Three-step guided questionnaire. Collects answers in memory only. On its
 * own (the tab) nothing is scored or sent; the analysis intake route reuses it
 * and submits the answers with the photo through renderFinish.
 */
export default function QuestionnaireScreen({
  hint = QUESTIONNAIRE_COPY.optionalHint,
  onExit,
  renderFinish,
}: QuestionnaireScreenProps = {}) {
  const flow = useQuestionnaireFlow();
  const questionIds = flow.step.questions.map((question) => question.id);

  return (
    // Keyed by step so each step opens scrolled to the top.
    <ScreenScrollView key={flow.stepIndex}>
      <ScreenHeader
        title={QUESTIONNAIRE_COPY.eyebrow}
        onBack={flow.isFirstStep ? onExit : flow.goBack}
      />

      <QuestionnaireProgress
        stepIndex={flow.stepIndex}
        stepCount={flow.stepCount}
        answeredCount={countAnswered(flow.answers, questionIds)}
        questionCount={questionIds.length}
      />

      <PageTitle title={flow.step.title} description={flow.step.description} />

      <ThemedText themeColor="textSecondary" style={styles.hint}>
        {hint}
      </ThemedText>

      {flow.step.questions.map((question) => (
        <QuestionCard
          key={question.id}
          question={question}
          selectedValue={flow.answers[question.id]}
          onToggle={flow.toggleAnswer}
        />
      ))}

      {flow.isLastStep ? (
        (renderFinish?.(flow.answers) ?? <QuestionnaireComplete onStartOver={flow.reset} />)
      ) : (
        <PillButton label={QUESTIONNAIRE_COPY.continueLabel} icon="arrowRight" onPress={flow.goNext} />
      )}

      <LearningNoticeCard />
    </ScreenScrollView>
  );
}

const styles = StyleSheet.create({
  hint: {
    fontSize: FontSize.small,
    lineHeight: LineHeight.small,
    fontWeight: 'normal',
  },
});
