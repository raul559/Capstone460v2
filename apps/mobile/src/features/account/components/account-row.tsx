import type { ReactNode } from 'react';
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
  /** Replaces the default chevron on available rows, e.g. a radio indicator. */
  trailing?: ReactNode;
  accessibilityRole?: 'button' | 'radio';
  selected?: boolean;
};

/** One line of an account list: leading icon, title and subtitle, and a trailing affordance. */
export function AccountRow({
  title,
  subtitle,
  icon,
  onPress,
  trailing,
  accessibilityRole = 'button',
  selected,
}: AccountRowProps) {
  const isAvailable = onPress !== undefined;

  return (
    <Pressable
      accessibilityRole={accessibilityRole}
      accessibilityState={{ disabled: !isAvailable, selected }}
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

      {isAvailable ? (trailing ?? <Icon name="chevronRight" size={CHEVRON_SIZE} />) : <ComingSoonBadge />}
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
