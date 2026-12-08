import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { FontSize, Radius, Spacing, type ThemePalette } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

/** Marks an account option that has no backing service yet, so it never looks like it worked. */
export function ComingSoonBadge() {
  const styles = createStyles(useTheme());

  return (
    <View style={styles.badge}>
      <ThemedText themeColor="textSecondary" style={styles.label}>
        Coming soon
      </ThemedText>
    </View>
  );
}

function createStyles(colors: ThemePalette) {
  return StyleSheet.create({
    badge: {
      borderRadius: Radius.pill,
      borderWidth: 1,
      borderColor: colors.border,
      paddingHorizontal: Spacing.two,
      paddingVertical: Spacing.half,
    },
    label: {
      fontSize: FontSize.caption,
      lineHeight: FontSize.caption * 1.2,
      fontWeight: 'bold',
    },
  });
}
