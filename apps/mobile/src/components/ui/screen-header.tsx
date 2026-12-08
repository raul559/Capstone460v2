import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { IconButton } from '@/components/ui/icon-button';
import { FontSize, Layout, Spacing } from '@/constants/theme';

type ScreenHeaderProps = {
  title: string;
  /** `eyebrow` is the small caps label (IMAGE ANALYSIS); `page` is the large title (Your account). */
  variant?: 'eyebrow' | 'page';
  /** Defaults to going back, or to Home when there is no screen to go back to. */
  onBack?: () => void;
  /** Right-hand slot, e.g. an IconButton or BrandMark. The title stays centred either way. */
  trailing?: ReactNode;
};

export function ScreenHeader({
  title,
  variant = 'eyebrow',
  onBack = goBackOrHome,
  trailing,
}: ScreenHeaderProps) {
  return (
    <View style={styles.header}>
      <View style={styles.side}>
        <IconButton icon="arrowLeft" accessibilityLabel="Go back" onPress={onBack} />
      </View>

      <ThemedText
        accessibilityRole="header"
        style={variant === 'page' ? styles.pageTitle : styles.eyebrow}
      >
        {title}
      </ThemedText>

      <View style={[styles.side, styles.trailing]}>{trailing}</View>
    </View>
  );
}

function goBackOrHome() {
  if (router.canGoBack()) {
    router.back();
    return;
  }

  router.navigate('/');
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  // Equal-width side slots keep the title centred whatever the trailing content is.
  side: {
    flex: 1,
    minHeight: Layout.iconButton,
    justifyContent: 'center',
    alignItems: 'flex-start',
  },
  eyebrow: {
    fontSize: FontSize.footnote,
    lineHeight: FontSize.footnote * 1.2,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  pageTitle: {
    fontSize: FontSize.pageTitle,
    lineHeight: FontSize.pageTitle * 1.2,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  trailing: {
    alignItems: 'flex-end',
  },
});
