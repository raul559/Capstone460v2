import { Pressable, StyleSheet } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Icon } from '@/components/ui/icon';
import { FontSize, Layout, Opacity, Radius, Shadows, type ThemePalette } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

const CHEVRON_SIZE = 18;

type ChatSuggestionProps = {
  question: string;
  onSelect: (question: string) => void;
};

/** Tappable suggested question that sends itself as the next message. */
export function ChatSuggestion({ question, onSelect }: ChatSuggestionProps) {
  const colors = useTheme();
  const styles = createStyles(colors);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityHint="Sends this question to the assistant"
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
