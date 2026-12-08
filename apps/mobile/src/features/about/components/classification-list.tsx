import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Card } from '@/components/ui/card';
import { FontSize, LineHeight, Spacing, type ThemePalette } from '@/constants/theme';
import type { SupportedClassification } from '@/features/about/constants';
import { useTheme } from '@/hooks/use-theme';

/** Wide enough for the longest code (AKIEC) so the names line up in one column. */
const CODE_COLUMN_WIDTH = 52;

type ClassificationListProps = {
  classifications: readonly SupportedClassification[];
};

/** One card listing each class code beside its plain-language name, separated by hairlines. */
export function ClassificationList({ classifications }: ClassificationListProps) {
  const styles = createStyles(useTheme());

  return (
    <Card style={styles.card}>
      {classifications.map((classification, index) => (
        <View
          key={classification.code}
          accessible
          accessibilityLabel={`${classification.code}: ${classification.name}`}
          style={[styles.row, index > 0 && styles.divider]}
        >
          <ThemedText themeColor="accent" style={styles.code}>
            {classification.code}
          </ThemedText>
          <ThemedText themeColor="textSecondary" style={styles.name}>
            {classification.name}
          </ThemedText>
        </View>
      ))}
    </Card>
  );
}

function createStyles(colors: ThemePalette) {
  return StyleSheet.create({
    card: {
      gap: 0,
      paddingVertical: Spacing.one,
    },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: Spacing.two,
      paddingVertical: Spacing.two,
    },
    divider: {
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: colors.border,
    },
    code: {
      width: CODE_COLUMN_WIDTH,
      fontSize: FontSize.small,
      lineHeight: LineHeight.small,
      fontWeight: 'bold',
    },
    name: {
      flex: 1,
      fontSize: FontSize.body,
      lineHeight: LineHeight.body,
      fontWeight: 'normal',
    },
  });
}
