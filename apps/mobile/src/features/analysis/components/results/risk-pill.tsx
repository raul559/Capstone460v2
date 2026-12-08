import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { FontSize, Radius, Shadows, Spacing, type ThemePalette } from '@/constants/theme';
import { getRiskTone } from '@/features/analysis/utils/risk-tone';
import { useTheme } from '@/hooks/use-theme';

const DOT_SIZE = 5;

type Props = {
  /** Raw risk_score from the analysis; decides the tone. */
  riskScore: string;
  /** Display label already resolved from riskLabels. */
  label: string;
};

/** Deterministic risk level from the expert system, shown as a dot and label. */
export function RiskPill({ riskScore, label }: Props) {
  const colors = useTheme();
  const styles = createStyles(colors);
  const toneColor = getRiskTone(riskScore) === 'routine' ? colors.accent : colors.danger;

  return (
    <View style={styles.pill} accessible accessibilityLabel={`Risk level: ${label}`}>
      <View style={[styles.dot, { backgroundColor: toneColor }]} />
      <ThemedText style={[styles.label, { color: toneColor }]} numberOfLines={2}>
        {label}
      </ThemedText>
    </View>
  );
}

function createStyles(colors: ThemePalette) {
  return StyleSheet.create({
    pill: {
      flexShrink: 1,
      flexDirection: 'row',
      alignItems: 'center',
      alignSelf: 'flex-start',
      gap: Spacing.two,
      paddingVertical: Spacing.one,
      paddingHorizontal: Spacing.three,
      borderRadius: Radius.pill,
      backgroundColor: colors.backgroundSelected,
      boxShadow: Shadows.card,
    },
    dot: {
      width: DOT_SIZE,
      height: DOT_SIZE,
      borderRadius: DOT_SIZE / 2,
    },
    label: {
      flexShrink: 1,
      fontSize: FontSize.small,
      lineHeight: FontSize.small * 1.4,
      fontWeight: '600',
    },
  });
}
