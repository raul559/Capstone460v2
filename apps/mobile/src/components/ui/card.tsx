import type { ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { Layout, Radius, Shadows, Spacing, type ThemePalette } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type CardProps = {
  children: ReactNode;
  /** `panel` is the larger, rounder surface used for content blocks on Upload, Results, and Account. */
  variant?: 'card' | 'panel';
  /** Draws the accent border used to set a card apart (Part II: Questionnaire). */
  outlined?: boolean;
  style?: StyleProp<ViewStyle>;
};

/** Raised surface with the design's card color, radius, padding, and shadow. */
export function Card({ children, variant = 'card', outlined = false, style }: CardProps) {
  const styles = createStyles(useTheme());

  return (
    <View
      style={[styles.card, variant === 'panel' && styles.panel, outlined && styles.outlined, style]}
    >
      {children}
    </View>
  );
}

function createStyles(colors: ThemePalette) {
  return StyleSheet.create({
    card: {
      backgroundColor: colors.backgroundElement,
      borderRadius: Radius.card,
      padding: Layout.cardPadding,
      gap: Layout.cardGap,
      boxShadow: Shadows.card,
    },
    panel: {
      borderRadius: Radius.panel,
      padding: Spacing.three,
    },
    outlined: {
      borderWidth: 1,
      borderColor: colors.accent,
    },
  });
}
