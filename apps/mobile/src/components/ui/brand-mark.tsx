import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Icon } from '@/components/ui/icon';
import { FontSize, Radius, type ThemePalette } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

const SYMBOL_SIZE = 34;
const SYMBOL_ICON_SIZE = 20;
const TAGLINE_SIZE = 9;

/** SkinAI logo: framed scan symbol with the "SkinAI / CLASSIFIER" wordmark. */
export function BrandMark() {
  const styles = createStyles(useTheme());

  return (
    <View accessible accessibilityLabel="SkinAI Classifier" style={styles.brand}>
      <View style={styles.symbol}>
        <Icon name="scan" size={SYMBOL_ICON_SIZE} />
      </View>

      <View style={styles.wordmark}>
        <ThemedText themeColor="textSecondary" style={styles.name}>
          SkinAI
        </ThemedText>
        <ThemedText style={styles.tagline}>CLASSIFIER</ThemedText>
      </View>
    </View>
  );
}

function createStyles(colors: ThemePalette) {
  return StyleSheet.create({
    brand: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
    },
    symbol: {
      width: SYMBOL_SIZE,
      height: SYMBOL_SIZE,
      borderRadius: Radius.brand,
      borderWidth: 1,
      borderColor: colors.text,
      alignItems: 'center',
      justifyContent: 'center',
    },
    wordmark: {
      gap: 2,
    },
    name: {
      fontSize: FontSize.wordmark,
      lineHeight: FontSize.wordmark * 1.2,
      fontWeight: 'bold',
    },
    tagline: {
      fontSize: TAGLINE_SIZE,
      lineHeight: TAGLINE_SIZE * 1.2,
      fontWeight: 'normal',
    },
  });
}
