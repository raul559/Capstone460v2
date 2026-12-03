import { ActivityIndicator, Pressable, StyleSheet } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Icon } from '@/components/ui/icon';
import type { IconName } from '@/constants/icons';
import { FontSize, Layout, Opacity, Radius, Shadows, type ThemePalette } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

const ICON_SIZE = 18;

type PillButtonProps = {
  label: string;
  onPress: () => void;
  /** Trailing icon at the right edge of the pill. */
  icon?: IconName;
  disabled?: boolean;
  /** Shows a spinner in place of the icon and blocks presses. */
  loading?: boolean;
  accessibilityLabel?: string;
  accessibilityHint?: string;
};

/** Primary call to action: full-width accent pill with a label and trailing icon. */
export function PillButton({
  label,
  onPress,
  icon,
  disabled = false,
  loading = false,
  accessibilityLabel,
  accessibilityHint,
}: PillButtonProps) {
  const colors = useTheme();
  const styles = createStyles(colors);
  const isDisabled = disabled || loading;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      disabled={isDisabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        isDisabled && styles.disabled,
        pressed && styles.pressed,
      ]}
    >
      <ThemedText style={styles.label}>{label}</ThemedText>

      {loading ? <ActivityIndicator color={colors.onAccent} /> : null}
      {!loading && icon ? <Icon name={icon} size={ICON_SIZE} color={colors.onAccent} /> : null}
    </Pressable>
  );
}

function createStyles(colors: ThemePalette) {
  return StyleSheet.create({
    button: {
      height: Layout.pillHeight,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: Layout.pillPaddingHorizontal,
      borderRadius: Radius.pill,
      backgroundColor: colors.accent,
      boxShadow: Shadows.pill,
    },
    disabled: {
      opacity: Opacity.disabled,
    },
    pressed: {
      opacity: Opacity.pressed,
    },
    label: {
      color: colors.onAccent,
      fontSize: FontSize.button,
      lineHeight: FontSize.button * 1.2,
      fontWeight: 'bold',
    },
  });
}
