import { Pressable, StyleSheet } from 'react-native';

import { Icon } from '@/components/ui/icon';
import type { IconName } from '@/constants/icons';
import { Layout, Opacity, Radius, type ThemePalette } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

const FILLED_ICON_SIZE = 18;
const PLAIN_ICON_SIZE = 20;

type IconButtonProps = {
  icon: IconName;
  accessibilityLabel: string;
  onPress: () => void;
  /** `filled` is the accent square used for Back; `plain` has no background. */
  variant?: 'filled' | 'plain';
};

export function IconButton({
  icon,
  accessibilityLabel,
  onPress,
  variant = 'filled',
}: IconButtonProps) {
  const colors = useTheme();
  const styles = createStyles(colors);
  const isFilled = variant === 'filled';

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      hitSlop={4}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        isFilled && styles.filled,
        pressed && styles.pressed,
      ]}
    >
      <Icon
        name={icon}
        size={isFilled ? FILLED_ICON_SIZE : PLAIN_ICON_SIZE}
        color={isFilled ? colors.onAccent : colors.text}
      />
    </Pressable>
  );
}

function createStyles(colors: ThemePalette) {
  return StyleSheet.create({
    button: {
      width: Layout.iconButton,
      height: Layout.iconButton,
      borderRadius: Radius.control,
      alignItems: 'center',
      justifyContent: 'center',
    },
    filled: {
      backgroundColor: colors.accent,
    },
    pressed: {
      opacity: Opacity.pressed,
    },
  });
}
