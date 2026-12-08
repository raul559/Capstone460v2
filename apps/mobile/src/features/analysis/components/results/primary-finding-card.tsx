import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { TextLink } from '@/components/ui/text-link';
import { FontSize, LineHeight, Radius, Shadows, Spacing, type ThemePalette } from '@/constants/theme';
import { DEFAULT_PREDICTION_DESCRIPTION, formatConfidencePercent, predictionDescriptions, predictionLabels, riskLabels } from '@/features/analysis/utils/prediction-labels';
import { useTheme } from '@/hooks/use-theme';
import { RiskPill } from '@/features/analysis/components/results/risk-pill';
import type { DisplayPrediction } from '@/features/analysis/types';

const FINDING_TITLE_SIZE = 22;
const CODE_BADGE_RADIUS = 6;

type Props = {
  prediction: DisplayPrediction;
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
        <RiskPill riskScore={riskScore} label={risk} />
        <ThemedText style={styles.confidenceText}>
          Confidence: {formatConfidencePercent(prediction.confidence)}%
        </ThemedText>
      </View>

      <ThemedText style={styles.disclaimer}>
        Preliminary AI finding · Not a diagnosis
      </ThemedText>

      <TextLink
        label="Learn more about this condition"
        accessibilityHint="Opens general information about this condition"
        onPress={() => router.push({ pathname: '/learn-more', params: { code } })}
      />
    </View>
  );
}

function createStyles(colors: ThemePalette) {
  return StyleSheet.create({
    findingCard: {
      backgroundColor: colors.backgroundElement,
      borderRadius: Radius.panel,
      padding: Spacing.three,
      boxShadow: Shadows.card,
    },
    findingHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: Spacing.three,
    },
    sectionLabel: {
      color: colors.text,
      fontSize: FontSize.caption,
      lineHeight: FontSize.caption * 1.2,
      fontWeight: 'bold',
      letterSpacing: 0.5,
    },
    codeBadge: {
      backgroundColor: colors.text,
      borderRadius: CODE_BADGE_RADIUS,
      paddingVertical: Spacing.one,
      paddingHorizontal: Spacing.two,
    },
    codeText: {
      color: colors.backgroundElement,
      fontSize: FontSize.caption,
      lineHeight: FontSize.caption * 1.2,
      fontWeight: 'bold',
    },
    findingTitle: {
      color: colors.text,
      fontSize: FINDING_TITLE_SIZE,
      lineHeight: FINDING_TITLE_SIZE * 1.2,
      fontWeight: 'bold',
      marginBottom: Spacing.two,
    },
    description: {
      color: colors.textSecondary,
      fontSize: FontSize.label,
      lineHeight: LineHeight.small,
      fontWeight: 'normal',
      marginBottom: Spacing.two,
    },
    confidenceRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: Spacing.two,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: colors.border,
      paddingTop: Spacing.two,
      marginBottom: Spacing.two,
    },
    confidenceText: {
      color: colors.accent,
      fontSize: FontSize.footnote,
      lineHeight: FontSize.footnote * 1.4,
      fontWeight: '600',
    },
    disclaimer: {
      color: colors.textSecondary,
      fontSize: FontSize.footnote,
      lineHeight: FontSize.footnote * 1.4,
      marginBottom: Spacing.three,
    },
  });
}
