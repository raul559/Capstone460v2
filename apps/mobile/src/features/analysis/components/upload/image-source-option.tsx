import { Pressable, StyleSheet } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Icon } from '@/components/ui/icon';
import type { IconName } from '@/constants/icons';
import { FontSize, LineHeight, Opacity, Spacing } from '@/constants/theme';

const ICON_SIZE = 14;

type Props = {
  label: string;
  onPress: () => void;
  disabled: boolean;
  icon?: IconName;
};

/** Compact text button for picking an image source ("Photo library", "Take a photo"). */
export function ImageSourceOption({ label, onPress, disabled, icon }: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      hitSlop={Spacing.two}
      onPress={onPress}
      style={({ pressed }) => [styles.option, pressed && styles.pressed]}
    >
      {icon ? <Icon name={icon} size={ICON_SIZE} /> : null}
      <ThemedText style={styles.label}>{label}</ThemedText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.one,
    paddingVertical: Spacing.one,
  },
  pressed: {
    opacity: Opacity.pressed,
  },
  label: {
    fontSize: FontSize.small,
    lineHeight: LineHeight.small,
    fontWeight: 'bold',
  },
});
