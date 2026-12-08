import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { FontSize, LineHeight, Spacing } from '@/constants/theme';

type SectionHeadingProps = {
  title: string;
  description?: string;
};

/** Small bold title with an optional body paragraph, e.g. "Part I: Image Analysis" or "What is SkinAI?". */
export function SectionHeading({ title, description }: SectionHeadingProps) {
  return (
    <View style={styles.container}>
      <ThemedText accessibilityRole="header" themeColor="textSecondary" style={styles.title}>
        {title}
      </ThemedText>

      {description ? (
        <ThemedText themeColor="textSecondary" style={styles.description}>
          {description}
        </ThemedText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: Spacing.one,
  },
  title: {
    fontSize: FontSize.label,
    lineHeight: LineHeight.small,
    fontWeight: 'bold',
  },
  description: {
    fontSize: FontSize.body,
    lineHeight: LineHeight.body,
    fontWeight: 'normal',
  },
});
