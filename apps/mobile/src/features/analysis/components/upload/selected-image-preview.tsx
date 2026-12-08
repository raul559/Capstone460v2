import { Image, StyleSheet } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { FontSize, LineHeight, Radius } from '@/constants/theme';
import { ImageSourceOption } from '@/features/analysis/components/upload/image-source-option';

const PREVIEW_HEIGHT = 190;

type Props = {
  imageUri: string;
  isAnalyzing: boolean;
  onChooseImage: () => void;
};

export function SelectedImagePreview({ imageUri, isAnalyzing, onChooseImage }: Props) {
  return (
    <>
      <Image
        source={{ uri: imageUri }}
        style={styles.previewImage}
        resizeMode="contain"
        accessibilityLabel="Selected skin image preview"
      />

      <ThemedText style={styles.title}>Image selected</ThemedText>

      <ThemedText themeColor="textSecondary" style={styles.caption}>
        Your image is ready for analysis.
      </ThemedText>

      <ImageSourceOption
        label="Choose another image"
        icon="image"
        disabled={isAnalyzing}
        onPress={onChooseImage}
      />
    </>
  );
}

const styles = StyleSheet.create({
  previewImage: {
    width: '100%',
    height: PREVIEW_HEIGHT,
    borderRadius: Radius.card,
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
});
