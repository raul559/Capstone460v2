import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { IconTile } from '@/components/ui/icon-tile';
import { FontSize, LineHeight, Spacing, type ThemePalette } from '@/constants/theme';
import { ImageSourceOption } from '@/features/analysis/components/upload/image-source-option';
import { useTheme } from '@/hooks/use-theme';

const UPLOAD_TILE_SIZE = 52;
const DIVIDER_HEIGHT = 14;

type Props = {
  isAnalyzing: boolean;
  onChooseImage: () => void;
  onOpenCamera: () => void;
};

export function ImageSourceOptions({ isAnalyzing, onChooseImage, onOpenCamera }: Props) {
  const styles = createStyles(useTheme());

  return (
    <>
      <View style={styles.uploadTile}>
        <IconTile icon="imagePlus" size={UPLOAD_TILE_SIZE} />
      </View>

      <ThemedText style={styles.title}>Choose an image</ThemedText>

      <ThemedText themeColor="textSecondary" style={styles.caption}>
        JPG or PNG · Up to 10 MB
      </ThemedText>

      <View style={styles.sourceRow}>
        <ImageSourceOption
          label="Photo library"
          disabled={isAnalyzing}
          onPress={onChooseImage}
        />

        <View style={styles.divider} />

        <ImageSourceOption
          label="Take a photo"
          icon="camera"
          disabled={isAnalyzing}
          onPress={onOpenCamera}
        />
      </View>
    </>
  );
}

function createStyles(colors: ThemePalette) {
  return StyleSheet.create({
    uploadTile: {
      marginBottom: Spacing.two,
    },
    title: {
      fontSize: FontSize.heading,
      lineHeight: FontSize.heading * 1.2,
      fontWeight: 'bold',
    },
    caption: {
      fontSize: FontSize.small,
      lineHeight: LineHeight.small,
      fontWeight: 'normal',
      textAlign: 'center',
    },
    sourceRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      flexWrap: 'wrap',
      gap: Spacing.three,
    },
    divider: {
      width: StyleSheet.hairlineWidth,
      height: DIVIDER_HEIGHT,
      backgroundColor: colors.textSecondary,
    },
  });
}
