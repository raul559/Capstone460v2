import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ASK_BUTTON_CLEARANCE, AskSkinAIButton } from '@/components/ask-skinai-button';
import { Layout, type ThemePalette } from '@/constants/theme';
import type { ChatLaunchParams } from '@/utils/open-chat';
import { useTheme } from '@/hooks/use-theme';

type ScreenScrollViewProps = {
  children: ReactNode;
  /** Vertical space between direct children. Defaults to the design's 15 pt section gap. */
  gap?: number;
  /** Set on stack screens with no tab bar, which must keep content clear of the home indicator. */
  withBottomInset?: boolean;
  contentContainerStyle?: StyleProp<ViewStyle>;
  /** The floating "Ask SkinAI" bubble is on every screen unless turned off (e.g. sign-in). */
  showAskButton?: boolean;
  /** Context the bubble opens the chat with, e.g. the analysis on screen. */
  chatParams?: ChatLaunchParams;
};

/**
 * Screen frame: themed background, top safe area, and a scrolling column with
 * the design's horizontal padding. On tab screens the tab bar handles the bottom inset.
 */
export function ScreenScrollView({
  children,
  gap = Layout.screenGap,
  withBottomInset = false,
  contentContainerStyle,
  showAskButton = true,
  chatParams,
}: ScreenScrollViewProps) {
  const styles = createStyles(useTheme());

  return (
    <SafeAreaView style={styles.safeArea} edges={withBottomInset ? ['top', 'bottom'] : ['top']}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.content,
          { gap },
          // Let the last item scroll clear of the floating bubble.
          showAskButton && { paddingBottom: Layout.screenPaddingBottom + ASK_BUTTON_CLEARANCE },
          contentContainerStyle,
        ]}
        showsVerticalScrollIndicator={false}
        // Lets a tap on a button register while the keyboard is open, instead of only dismissing it.
        keyboardShouldPersistTaps="handled"
      >
        {children}
      </ScrollView>
      {showAskButton ? <AskSkinAIButton chatParams={chatParams} /> : null}
    </SafeAreaView>
  );
}

function createStyles(colors: ThemePalette) {
  return StyleSheet.create({
    safeArea: {
      flex: 1,
      backgroundColor: colors.background,
    },
    scroll: {
      flex: 1,
    },
    content: {
      paddingHorizontal: Layout.screenPadding,
      paddingTop: Layout.screenPaddingTop,
      paddingBottom: Layout.screenPaddingBottom,
    },
  });
}
