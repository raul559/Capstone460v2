
import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import type { ThemePalette } from '@/constants/theme';
import {
  DEFAULT_PREDICTION_DESCRIPTION,
  formatConfidencePercent,
  predictionDescriptions,
  predictionLabels,
  riskLabels,
} from '@/features/analysis/utils/prediction-labels';
import { useTheme } from '@/hooks/use-theme';
import type { SkinPrediction } from '@/types/skin-analysis';

type Props = {
  prediction: SkinPrediction;
  riskScore: string;
};

export function PrimaryFindingCard({ prediction, riskScore }: Props) {
  const styles = createStyles(useTheme());

  const code = prediction.label.toLowerCase();
  const risk = riskLabels[riskScore] ?? riskScore;

  return (
    <View style={styles.findingCard}>
      <View style={styles.findingHeader}>
        <ThemedText style={styles.sectionLabel}>
          PRIMARY FINDING
        </ThemedText>
        <View style={styles.codeBadge}>
          <ThemedText style={styles.codeText}>
            {code.toUpperCase()}
          </ThemedText>
        </View>
      </View>

      <ThemedText style={styles.findingTitle}>
        {predictionLabels[code] ?? prediction.label}
      </ThemedText>

      <ThemedText style={styles.description}>
        {predictionDescriptions[code] ?? DEFAULT_PREDICTION_DESCRIPTION}
      </ThemedText>

      <View style={styles.confidenceRow}>
        <View style={styles.confidenceBadge}>
          <ThemedText style={styles.confidenceText}>
            Confidence: {formatConfidencePercent(prediction.confidence)}%
          </ThemedText>
        </View>
      </View>

      <View style={styles.riskBadge}>
        <ThemedText style={styles.riskText}>
          {risk}
        </ThemedText>
      </View>

      <ThemedText style={styles.learnMore}>
        Preliminary AI finding · Not a diagnosis
      </ThemedText>

      <Pressable
        accessibilityRole="button"
        onPress={() =>
          router.push({
            pathname: '/learn-more',
            params: { code },
          })
        }
        style={({ pressed }) => [
          styles.learnMoreButton,
          pressed && styles.buttonPressed,
        ]}
      >
        <ThemedText style={styles.learnMoreButtonText}>
          Learn More about this condition →
        </ThemedText>
      </Pressable>
    </View>
  );
}

function createStyles(colors: ThemePalette) {
  return StyleSheet.create({
    findingCard: {
      backgroundColor: colors.backgroundElement,
      borderColor: colors.border,
      borderWidth: 1,
      borderRadius: 18,
      padding: 18,
      marginBottom: 20,
      elevation: 4,
    },
    findingHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 10,
    },
    sectionLabel: {
      color: colors.text,
      fontSize: 10,
      fontWeight: 'bold',
      letterSpacing: 1,
    },
    codeBadge: {
      backgroundColor: colors.text,
      borderRadius: 6,
      paddingVertical: 5,
      paddingHorizontal: 9,
    },
    codeText: {
      color: colors.backgroundElement,
      fontSize: 10,
      fontWeight: 'bold',
    },
    findingTitle: {
      color: colors.text,
      fontSize: 23,
      fontWeight: 'bold',
      marginBottom: 10,
    },
    description: {
      color: colors.textSecondary,
      fontSize: 13,
      lineHeight: 20,
      marginBottom: 12,
    },
    confidenceRow: {
      flexDirection: 'row',
      marginBottom: 12,
    },
    confidenceBadge: {
      backgroundColor: colors.backgroundSelected,
      borderColor: colors.border,
      borderWidth: 1,
      borderRadius: 12,
      paddingVertical: 8,
      paddingHorizontal: 12,
    },
    confidenceText: {
      color: colors.accent,
      fontSize: 11,
      fontWeight: '600',
    },
    riskBadge: {
      alignSelf: 'flex-start',
      backgroundColor: colors.accent,
      borderRadius: 12,
      paddingVertical: 8,
      paddingHorizontal: 14,
      marginBottom: 10,
    },
    riskText: {
      color: colors.white,
      fontSize: 12,
      fontWeight: 'bold',
    },
    learnMore: {
      color: colors.textSecondary,
      fontSize: 11,
      marginBottom: 14,
    },
    learnMoreButton: {
      backgroundColor: colors.accent,
      borderRadius: 10,
      paddingVertical: 12,
      paddingHorizontal: 14,
      alignItems: 'center',
    },
    learnMoreButtonText: {
      color: colors.white,
      fontSize: 13,
      fontWeight: 'bold',
    },
    buttonPressed: {
      opacity: 0.75,
    },
  });
}
