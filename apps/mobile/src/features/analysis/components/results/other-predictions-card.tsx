import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Card } from '@/components/ui/card';
import { FontSize, LineHeight, Spacing, type ThemePalette } from '@/constants/theme';
import { formatConfidencePercent, predictionLabels } from '@/features/analysis/utils/prediction-labels';
import { useTheme } from '@/hooks/use-theme';
import type { DisplayPrediction } from '@/features/analysis/types';

type Props = {
  predictions: DisplayPrediction[];
};

/** The remaining top predictions, so the primary finding is not read as certain. */
export function OtherPredictionsCard({ predictions }: Props) {
  const styles = createStyles(useTheme());

  return (
    <Card variant="panel" style={styles.card}>
      <ThemedText style={styles.title}>Other possible findings</ThemedText>

      {predictions.map((prediction, index) => {
        const label = prediction.label.toLowerCase();

        return (
          <View key={`${prediction.label}-${index}`} style={styles.row}>
            <ThemedText themeColor="textSecondary" style={styles.name}>
              {predictionLabels[label] ?? prediction.label}
            </ThemedText>
            <ThemedText style={styles.confidence}>
              {formatConfidencePercent(prediction.confidence)}%
            </ThemedText>
          </View>
        );
      })}
    </Card>
  );
}

function createStyles(colors: ThemePalette) {
  return StyleSheet.create({
    card: {
      gap: 0,
    },
    title: {
      fontSize: FontSize.label,
      lineHeight: LineHeight.small,
      fontWeight: 'bold',
      marginBottom: Spacing.two,
    },
    row: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      gap: Spacing.two,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: colors.border,
      paddingVertical: Spacing.two,
    },
    name: {
      flex: 1,
      fontSize: FontSize.small,
      lineHeight: LineHeight.small,
      fontWeight: 'normal',
    },
    confidence: {
      fontSize: FontSize.small,
      lineHeight: LineHeight.small,
      fontWeight: 'bold',
    },
  });
}
