import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Icon } from '@/components/ui/icon';
import type { IconName } from '@/constants/icons';
import { FontSize, LineHeight, Opacity, Spacing } from '@/constants/theme';
import { ComingSoonBadge } from '@/features/account/components/coming-soon-badge';

const LEADING_ICON_SIZE = 20;
const CHEVRON_SIZE = 18;
const ROW_MIN_HEIGHT = 56;

type AccountRowProps = {
  title: string;
  subtitle?: string;
  icon?: IconName;
  /** Leave undefined for options without a backing service: the row is disabled and marked Coming soon. */
  onPress?: () => void;
};

/** One line of an account list: leading icon, title and subtitle, and a chevron or Coming soon badge. */
export function AccountRow({ title, subtitle, icon, onPress }: AccountRowProps) {
  const isAvailable = onPress !== undefined;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !isAvailable }}
      accessibilityHint={isAvailable ? undefined : 'Not available yet'}
      disabled={!isAvailable}
      onPress={onPress}
      style={({ pressed }) => [
        styles.row,
        !isAvailable && styles.unavailable,
        pressed && styles.pressed,
      ]}
    >
      {icon && <Icon name={icon} size={LEADING_ICON_SIZE} />}

      <View style={styles.text}>
        <ThemedText style={styles.title}>{title}</ThemedText>
        {subtitle && (
          <ThemedText themeColor="textSecondary" style={styles.subtitle}>
            {subtitle}
          </ThemedText>
        )}
      </View>

      {isAvailable ? <Icon name="chevronRight" size={CHEVRON_SIZE} /> : <ComingSoonBadge />}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: ROW_MIN_HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two + Spacing.one,
  },
  unavailable: {
    opacity: Opacity.unavailable,
  },
  pressed: {
    opacity: Opacity.pressed,
  },
  text: {
    flex: 1,
    gap: Spacing.half,
  },
  title: {
    fontSize: FontSize.button,
    lineHeight: LineHeight.body,
    fontWeight: '500',
  },
  subtitle: {
    fontSize: FontSize.small,
    lineHeight: LineHeight.small,
    fontWeight: 'normal',
  },
});
