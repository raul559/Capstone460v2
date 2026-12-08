import { View, StyleSheet } from 'react-native';

import type { AnalysisDetail } from '@/api/analyses';
import { Card } from '@/components/ui/card';
import { SectionHeading } from '@/components/ui/section-heading';
import { SuggestionChip } from '@/components/ui/suggestion-chip';
import { Spacing } from '@/constants/theme';
import { RESULT_COPY as COPY } from '@/features/analysis/constants';
import { resultQuestions } from '@/features/analysis/utils/result-questions';
import { openChat } from '@/utils/open-chat';

type Props = {
  analysis: AnalysisDetail;
  /** The local photo, shown in the chat when available. */
  imageUri?: string;
};

/** Invites questions about a completed result; each opens the chat about this analysis. */
export function AskAboutResultCard({ analysis, imageUri }: Props) {
  const top = [...analysis.predictions].sort((a, b) => a.rank - b.rank)[0];
  const ask = (question: string) => openChat({ analysisId: analysis.id, imageUri, question });

  return (
    <Card>
      <View style={styles.content}>
        <SectionHeading title={COPY.askTitle} description={COPY.askBody} />
        {resultQuestions(top?.label).map((question) => (
          <SuggestionChip
            key={question}
            question={question}
            onSelect={ask}
            accessibilityHint={COPY.askHint}
          />
        ))}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: Spacing.two,
  },
});
