import { useState } from 'react';
import { Image, Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Card } from '@/components/ui/card';
import { Icon } from '@/components/ui/icon';
import { FontSize, Layout, Opacity, Radius, Spacing, type ThemePalette } from '@/constants/theme';
import { ImagePreviewModal } from '@/features/analysis/components/results/image-preview-modal';
import { getImageFileName } from '@/features/analysis/utils/image-file-name';
import { useTheme } from '@/hooks/use-theme';

const IMAGE_HEIGHT = 150;
const EXPAND_ICON_SIZE = 18;
const FALLBACK_CAPTION = 'Analyzed image';

type Props = {
  imageUri: string;
  /** Overrides the file name, e.g. for a saved photo behind a signed link. */
  caption?: string;
};

/** The photo that was analyzed, its file name, and a control to view it full screen. */
export function AnalyzedImageCard({ imageUri, caption: captionOverride }: Props) {
  const colors = useTheme();
  const styles = createStyles(colors);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const caption = captionOverride ?? getImageFileName(imageUri) ?? FALLBACK_CAPTION;

  return (
    <Card variant="panel" style={styles.card}>
      <View>
        <Image
          source={{ uri: imageUri }}
          style={styles.image}
          resizeMode="cover"
          accessibilityIgnoresInvertColors
        />

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="View image full screen"
          hitSlop={4}
          onPress={() => setIsPreviewOpen(true)}
          style={({ pressed }) => [styles.expandButton, pressed && styles.pressed]}
        >
          <Icon name="expand" size={EXPAND_ICON_SIZE} color={colors.accent} />
        </Pressable>
      </View>

      <ThemedText themeColor="textSecondary" style={styles.caption} numberOfLines={1}>
        {caption}
      </ThemedText>

      <ImagePreviewModal
        imageUri={imageUri}
        visible={isPreviewOpen}
        onClose={() => setIsPreviewOpen(false)}
      />
    </Card>
  );
}

function createStyles(colors: ThemePalette) {
  return StyleSheet.create({
    card: {
      padding: 0,
      gap: 0,
      overflow: 'hidden',
    },
    image: {
      width: '100%',
      height: IMAGE_HEIGHT,
      backgroundColor: colors.backgroundSelected,
    },
    expandButton: {
      position: 'absolute',
      right: Spacing.two,
      bottom: Spacing.two,
      width: Layout.iconButton,
      height: Layout.iconButton,
      borderRadius: Radius.control,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: colors.text,
    },
    pressed: {
      opacity: Opacity.pressed,
    },
    caption: {
      fontSize: FontSize.footnote,
      lineHeight: FontSize.footnote * 1.4,
      fontWeight: 'normal',
      paddingHorizontal: Layout.cardPadding,
      paddingVertical: Spacing.two,
    },
  });
}
