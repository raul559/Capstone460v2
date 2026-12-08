import { Pressable, StyleSheet } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { FontSize, LineHeight, Opacity, Radius, Spacing, type ThemePalette } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type AnswerOptionProps = {
  label: string;
  isSelected: boolean;
  onPress: () => void;
};

/** One selectable answer chip. Pressing a selected chip clears the answer. */
export function AnswerOption({ label, isSelected, onPress }: AnswerOptionProps) {
  const styles = createStyles(useTheme());

  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ checked: isSelected }}
      accessibilityHint={isSelected ? 'Clears this answer' : undefined}
      onPress={onPress}
      style={({ pressed }) => [
        styles.option,
        isSelected && styles.selected,
        pressed && styles.pressed,
      ]}
    >
      <ThemedText style={[styles.label, isSelected && styles.selectedLabel]}>{label}</ThemedText>
    </Pressable>
  );
}

function createStyles(colors: ThemePalette) {
  return StyleSheet.create({
    option: {
      paddingVertical: Spacing.two,
      paddingHorizontal: Spacing.three,
      borderRadius: Radius.pill,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.background,
    },
    selected: {
      borderColor: colors.accent,
      backgroundColor: colors.accent,
    },
    pressed: {
      opacity: Opacity.pressed,
    },
    label: {
      fontSize: FontSize.label,
      lineHeight: LineHeight.small,
      fontWeight: 'normal',
    },
    selectedLabel: {
      color: colors.onAccent,
      fontWeight: 'bold',
    },
  });
}
