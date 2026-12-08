import { Pressable, StyleSheet, View } from 'react-native';

import type { AnalysisSummary } from '@/api/analyses';
import { ThemedText } from '@/components/themed-text';
import { Card } from '@/components/ui/card';
import { Icon } from '@/components/ui/icon';
import { FontSize, LineHeight, Opacity, Spacing } from '@/constants/theme';
import { RiskPill } from '@/features/analysis/components/results/risk-pill';
import { describeOutcome, formatAnalysisDate } from '@/features/analysis/utils/history-display';

const CHEVRON_SIZE = 18;

type Props = {
  analysis: AnalysisSummary;
  onPress: () => void;
};

/** One saved analysis in the history list: when it was made and what came of it. */
export function HistoryRow({ analysis, onPress }: Props) {
  const outcome = describeOutcome(analysis);
  const date = formatAnalysisDate(analysis.created_at);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Analysis from ${date}: ${outcome.label}`}
      onPress={onPress}
      style={({ pressed }) => pressed && styles.pressed}
    >
      <Card style={styles.card}>
        <View style={styles.text}>
          <ThemedText style={styles.date}>{date}</ThemedText>
          {outcome.kind === 'result' ? (
            <RiskPill riskScore={outcome.riskLevel} label={outcome.label} />
          ) : (
            <ThemedText themeColor="textSecondary" style={styles.status}>
              {outcome.label}
            </ThemedText>
          )}
        </View>
        <Icon name="chevronRight" size={CHEVRON_SIZE} />
      </Card>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
  },
  text: {
    flex: 1,
    gap: Spacing.two,
  },
  date: {
    fontSize: FontSize.body,
    lineHeight: LineHeight.body,
    fontWeight: '600',
  },
  status: {
    fontSize: FontSize.small,
    lineHeight: LineHeight.small,
  },
  pressed: {
    opacity: Opacity.pressed,
  },
});
