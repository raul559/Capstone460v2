import { Image, Modal, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { IconButton } from '@/components/ui/icon-button';
import { Layout, type ThemePalette } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type Props = {
  imageUri: string;
  visible: boolean;
  onClose: () => void;
};

/** Full-screen view of the analyzed image, closed with the button or the system back gesture. */
export function ImagePreviewModal({ imageUri, visible, onClose }: Props) {
  const styles = createStyles(useTheme());

  return (
    <Modal visible={visible} animationType="fade" onRequestClose={onClose}>
      <SafeAreaView style={styles.container}>
        <View style={styles.toolbar}>
          <IconButton icon="x" accessibilityLabel="Close image" onPress={onClose} />
        </View>

        <Image
          source={{ uri: imageUri }}
          style={styles.image}
          resizeMode="contain"
          accessibilityLabel="Analyzed skin image"
          accessibilityIgnoresInvertColors
        />
      </SafeAreaView>
    </Modal>
  );
}

function createStyles(colors: ThemePalette) {
  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.tabBar,
    },
    toolbar: {
      flexDirection: 'row',
      justifyContent: 'flex-end',
      padding: Layout.screenPadding,
    },
    image: {
      flex: 1,
    },
  });
}
