import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { FontSize, LineHeight, Radius, Spacing, type ThemePalette } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

const TRACK_HEIGHT = 6;

type QuestionnaireProgressProps = {
  stepIndex: number;
  stepCount: number;
  answeredCount: number;
  questionCount: number;
};

/** "Step 1 of 3" label, answered count, and a segmented progress track. */
export function QuestionnaireProgress({
  stepIndex,
  stepCount,
  answeredCount,
  questionCount,
}: QuestionnaireProgressProps) {
  const styles = createStyles(useTheme());
  const stepLabel = `Step ${stepIndex + 1} of ${stepCount}`;

  return (
    <View style={styles.container}>
      <View style={styles.labels}>
        <ThemedText style={styles.step}>{stepLabel}</ThemedText>
        <ThemedText themeColor="textSecondary" style={styles.answered}>
          {`${answeredCount} of ${questionCount} answered`}
        </ThemedText>
      </View>

      <View
        accessible
        accessibilityRole="progressbar"
        accessibilityLabel={stepLabel}
        accessibilityValue={{ min: 1, max: stepCount, now: stepIndex + 1 }}
        style={styles.track}
      >
        {Array.from({ length: stepCount }, (_, index) => (
          <View
            key={index}
            style={[styles.segment, index <= stepIndex && styles.segmentComplete]}
          />
        ))}
      </View>
    </View>
  );
}

function createStyles(colors: ThemePalette) {
  return StyleSheet.create({
    container: {
      gap: Spacing.two,
    },
    labels: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'baseline',
    },
    step: {
      fontSize: FontSize.label,
      lineHeight: LineHeight.small,
      fontWeight: 'bold',
    },
    answered: {
      fontSize: FontSize.small,
      lineHeight: LineHeight.small,
      fontWeight: 'normal',
    },
    track: {
      flexDirection: 'row',
      gap: Spacing.one,
    },
    segment: {
      flex: 1,
      height: TRACK_HEIGHT,
      borderRadius: Radius.pill,
      backgroundColor: colors.backgroundElement,
    },
    segmentComplete: {
      backgroundColor: colors.accent,
    },
  });
}
