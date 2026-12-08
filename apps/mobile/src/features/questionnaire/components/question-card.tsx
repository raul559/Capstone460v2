import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Card } from '@/components/ui/card';
import { FontSize, LineHeight, Spacing } from '@/constants/theme';
import { AnswerOption } from '@/features/questionnaire/components/answer-option';
import type { QuestionnaireQuestion } from '@/features/questionnaire/types';

type QuestionCardProps = {
  question: QuestionnaireQuestion;
  /** The chosen option value, or undefined while the question is unanswered. */
  selectedValue: string | undefined;
  onToggle: (questionId: string, value: string) => void;
};

/** A question prompt with its single-choice answers. */
export function QuestionCard({ question, selectedValue, onToggle }: QuestionCardProps) {
  return (
    <Card variant="panel" style={styles.card}>
      <ThemedText style={styles.prompt}>{question.prompt}</ThemedText>

      <View accessibilityRole="radiogroup" accessibilityLabel={question.prompt} style={styles.options}>
        {question.options.map((option) => (
          <AnswerOption
            key={option.value}
            label={option.label}
            isSelected={selectedValue === option.value}
            onPress={() => onToggle(question.id, option.value)}
          />
        ))}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: Spacing.three,
  },
  prompt: {
    fontSize: FontSize.body,
    lineHeight: LineHeight.body,
    fontWeight: 'bold',
  },
  options: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
});
