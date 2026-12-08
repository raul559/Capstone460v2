import { Pressable, StyleSheet } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { FontSize, LineHeight, Opacity, Spacing } from '@/constants/theme';

/**
 * Text action for account deletion. Disabled until an account service can
 * actually delete data; it must never report a deletion that did not happen.
 */
export function AccountDeleteLink() {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Delete account"
      accessibilityHint="Not available yet"
      accessibilityState={{ disabled: true }}
      disabled
      style={styles.link}
    >
      <ThemedText style={styles.label}>Delete account</ThemedText>
      <ThemedText themeColor="textSecondary" style={styles.caption}>
        Coming soon
      </ThemedText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  link: {
    alignItems: 'center',
    gap: Spacing.half,
    paddingVertical: Spacing.one,
    opacity: Opacity.unavailable,
  },
  label: {
    fontSize: FontSize.label,
    lineHeight: LineHeight.small,
    fontWeight: '500',
  },
  caption: {
    fontSize: FontSize.caption,
    lineHeight: FontSize.caption * 1.2,
    fontWeight: 'normal',
  },
});
