import { StyleSheet } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Card } from '@/components/ui/card';
import { FontSize, LineHeight } from '@/constants/theme';

/** Shown when the stored result is missing, e.g. after a reload, so nothing looks like a result. */
export function ResultsUnavailable() {
  return (
    <Card variant="panel">
      <ThemedText accessibilityRole="header" style={styles.title}>
        Results unavailable
      </ThemedText>
      <ThemedText themeColor="textSecondary" style={styles.message}>
        We couldn&apos;t load your analysis. Please try again.
      </ThemedText>
    </Card>
  );
}

const styles = StyleSheet.create({
  title: {
    fontSize: FontSize.heading,
    lineHeight: FontSize.heading * 1.2,
    fontWeight: 'bold',
  },
  message: {
    fontSize: FontSize.body,
    lineHeight: LineHeight.body,
    fontWeight: 'normal',
  },
});
