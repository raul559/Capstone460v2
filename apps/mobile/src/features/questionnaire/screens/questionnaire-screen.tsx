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
import { countAnswered } from '@/features/questionnaire/utils/questionnaire-reducer';

/** Three-step guided questionnaire. Collects answers in memory only; nothing is scored. */
export default function QuestionnaireScreen() {
  const flow = useQuestionnaireFlow();
  const questionIds = flow.step.questions.map((question) => question.id);

  return (
    // Keyed by step so each step opens scrolled to the top.
    <ScreenScrollView key={flow.stepIndex}>
      <ScreenHeader
        title={QUESTIONNAIRE_COPY.eyebrow}
        onBack={flow.isFirstStep ? undefined : flow.goBack}
      />

      <QuestionnaireProgress
        stepIndex={flow.stepIndex}
        stepCount={flow.stepCount}
        answeredCount={countAnswered(flow.answers, questionIds)}
        questionCount={questionIds.length}
      />

      <PageTitle title={flow.step.title} description={flow.step.description} />

      <ThemedText themeColor="textSecondary" style={styles.hint}>
        {QUESTIONNAIRE_COPY.optionalHint}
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
        <QuestionnaireComplete onStartOver={flow.reset} />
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
