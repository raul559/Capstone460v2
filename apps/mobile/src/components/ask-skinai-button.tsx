import { Pressable, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { Icon } from '@/components/ui/icon';
import {
  FontSize,
  Layout,
  Opacity,
  Radius,
  Shadows,
  Spacing,
  type ThemePalette,
} from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { openChat, type ChatLaunchParams } from '@/utils/open-chat';

const ICON_SIZE = 20;

/** Height the bubble covers, so scrolling content can end clear of it. */
export const ASK_BUTTON_CLEARANCE = Layout.pillHeight + Spacing.three * 2;

type AskSkinAIButtonProps = {
  /** Context for the conversation, e.g. the analysis on screen. */
  chatParams?: ChatLaunchParams;
};

/**
 * The floating "Ask SkinAI" bubble, bottom right on every screen that uses
 * ScreenScrollView. The bottom safe area keeps it above the home indicator
 * and, on iOS, above the native tab bar.
 */
export function AskSkinAIButton({ chatParams }: AskSkinAIButtonProps) {
  const styles = createStyles(useTheme());
  const colors = useTheme();

  return (
    <SafeAreaView edges={['bottom']} style={styles.anchor} pointerEvents="box-none">
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Ask SkinAI"
        accessibilityHint="Opens the SkinAI learning assistant chat"
        onPress={() => openChat(chatParams)}
        style={({ pressed }) => [styles.bubble, pressed && styles.pressed]}
      >
        <Icon name="messageCircle" size={ICON_SIZE} color={colors.onAccent} />
        <ThemedText style={styles.label}>Ask SkinAI</ThemedText>
      </Pressable>
    </SafeAreaView>
  );
}

function createStyles(colors: ThemePalette) {
  return StyleSheet.create({
    anchor: {
      position: 'absolute',
      right: Layout.screenPadding,
      bottom: Spacing.three,
    },
    bubble: {
      height: Layout.pillHeight,
      flexDirection: 'row',
      alignItems: 'center',
      gap: Spacing.two,
      paddingHorizontal: Layout.pillPaddingHorizontal,
      borderRadius: Radius.pill,
      backgroundColor: colors.accent,
      boxShadow: Shadows.pill,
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
