import { StyleSheet } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { FontSize, LineHeight } from '@/constants/theme';

type Props = {
  hasImage: boolean;
};

/** Status caption under the Analyze button. */
export function UploadFooter({ hasImage }: Props) {
  return (
    <ThemedText themeColor="textSecondary" style={styles.caption}>
      {hasImage
        ? 'Ready to analyze · Educational use only'
        : 'Select an image to continue · Educational use only'}
    </ThemedText>
  );
}

const styles = StyleSheet.create({
  caption: {
    fontSize: FontSize.footnote,
    lineHeight: LineHeight.small,
    fontWeight: 'normal',
    textAlign: 'center',
  },
});
