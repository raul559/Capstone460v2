import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { FontSize, LineHeight, Spacing } from '@/constants/theme';

type PageTitleProps = {
  title: string;
  description?: string;
  /** `display` is the larger Home title; `page` is used on every other screen. */
  size?: 'page' | 'display';
};

export function PageTitle({ title, description, size = 'page' }: PageTitleProps) {
  return (
    <View style={styles.container}>
      <ThemedText
        accessibilityRole="header"
        style={size === 'display' ? styles.display : styles.page}
      >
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
    gap: Spacing.two,
  },
  page: {
    fontSize: FontSize.pageTitle,
    lineHeight: LineHeight.pageTitle,
    fontWeight: 'bold',
  },
  display: {
    fontSize: FontSize.display,
    lineHeight: LineHeight.display,
    fontWeight: 'bold',
  },
  description: {
    fontSize: FontSize.body,
    lineHeight: LineHeight.body,
    fontWeight: 'normal',
  },
});
