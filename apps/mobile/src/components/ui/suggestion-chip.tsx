import { Pressable, StyleSheet } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Icon } from '@/components/ui/icon';
import { FontSize, Layout, Opacity, Radius, Shadows, type ThemePalette } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

const CHEVRON_SIZE = 18;

type SuggestionChipProps = {
  question: string;
  onSelect: (question: string) => void;
  /** What happens on tap, for screen readers (sends it, or opens the chat with it). */
  accessibilityHint: string;
};

/** Tappable suggested question, e.g. in the chat or under a result. */
export function SuggestionChip({ question, onSelect, accessibilityHint }: SuggestionChipProps) {
  const colors = useTheme();
  const styles = createStyles(colors);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityHint={accessibilityHint}
      onPress={() => onSelect(question)}
      style={({ pressed }) => [styles.chip, pressed && styles.pressed]}
    >
      <ThemedText style={styles.text}>{question}</ThemedText>
      <Icon name="chevronRight" size={CHEVRON_SIZE} color={colors.text} />
    </Pressable>
  );
}

function createStyles(colors: ThemePalette) {
  return StyleSheet.create({
    chip: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: Layout.cardGap,
      backgroundColor: colors.backgroundElement,
      borderRadius: Radius.card,
      padding: Layout.cardPadding,
      boxShadow: Shadows.card,
    },
    text: {
      flex: 1,
      fontSize: FontSize.label,
      lineHeight: FontSize.label * 1.2,
      fontWeight: 'bold',
    },
    pressed: {
      opacity: Opacity.pressed,
    },
  });
}
