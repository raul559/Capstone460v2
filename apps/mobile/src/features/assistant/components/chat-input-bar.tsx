import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Icon } from '@/components/ui/icon';
import { FontSize, Layout, Opacity, Radius, Shadows, Spacing, type ThemePalette } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

const MAX_MESSAGE_LENGTH = 1000;
const MAX_INPUT_HEIGHT = 90;
const SEND_ICON_SIZE = 18;

type ChatInputBarProps = {
  value: string;
  onChangeText: (text: string) => void;
  onSend: (text: string) => void;
  /** True while a reply is on its way: one question at a time. */
  busy?: boolean;
};

export function ChatInputBar({ value, onChangeText, onSend, busy = false }: ChatInputBarProps) {
  const colors = useTheme();
  const styles = createStyles(colors);
  const isEmpty = !value.trim() || busy;

  return (
    <View style={styles.section}>
      <View style={styles.field}>
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder="Ask SkinAI a question..."
          placeholderTextColor={colors.textSecondary}
          accessibilityLabel="Message to SkinAI"
          style={styles.input}
          multiline
          maxLength={MAX_MESSAGE_LENGTH}
        />

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Send message"
          accessibilityState={{ disabled: isEmpty }}
          disabled={isEmpty}
          onPress={() => onSend(value)}
          style={({ pressed }) => [
            styles.sendButton,
            isEmpty && styles.disabled,
            pressed && styles.pressed,
          ]}
        >
          <Icon name="arrowUp" size={SEND_ICON_SIZE} color={colors.onAccent} />
        </Pressable>
      </View>

      <ThemedText themeColor="textSecondary" style={styles.disclaimer}>
        The assistant explains general information only. It does not assess risk or diagnose.
      </ThemedText>
    </View>
  );
}

function createStyles(colors: ThemePalette) {
  return StyleSheet.create({
    section: {
      paddingHorizontal: Layout.screenPadding,
      paddingTop: Spacing.two,
      paddingBottom: Spacing.three,
      gap: Spacing.two,
      backgroundColor: colors.background,
    },
    field: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: Spacing.two,
      backgroundColor: colors.backgroundElement,
      borderRadius: Radius.panel,
      paddingLeft: Layout.cardPadding,
      paddingRight: Spacing.one + Spacing.half,
      paddingVertical: Spacing.one + Spacing.half,
      boxShadow: Shadows.card,
    },
    input: {
      flex: 1,
      color: colors.text,
      fontSize: FontSize.body,
      maxHeight: MAX_INPUT_HEIGHT,
      paddingVertical: Spacing.two,
    },
    sendButton: {
      width: Layout.iconButton,
      height: Layout.iconButton,
      borderRadius: Radius.control,
      backgroundColor: colors.accent,
      alignItems: 'center',
      justifyContent: 'center',
    },
    disabled: {
      opacity: Opacity.disabled,
    },
    pressed: {
      opacity: Opacity.pressed,
    },
    disclaimer: {
      fontSize: FontSize.caption,
      lineHeight: FontSize.caption * 1.2,
      fontWeight: 'normal',
      textAlign: 'center',
    },
  });
}
