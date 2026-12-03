import { StyleSheet, View } from 'react-native';

import { type ThemePalette } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

const OUTER_SIZE = 20;
const INNER_SIZE = 10;

type RadioIndicatorProps = {
  selected: boolean;
};

/** Visual radio dot. The row that contains it carries the radio role and state. */
export function RadioIndicator({ selected }: RadioIndicatorProps) {
  const styles = createStyles(useTheme());

  return (
    <View style={[styles.outer, selected && styles.outerSelected]}>
      {selected && <View style={styles.inner} />}
    </View>
  );
}

function createStyles(colors: ThemePalette) {
  return StyleSheet.create({
    outer: {
      width: OUTER_SIZE,
      height: OUTER_SIZE,
      borderRadius: OUTER_SIZE / 2,
      borderWidth: 2,
      borderColor: colors.textSecondary,
      alignItems: 'center',
      justifyContent: 'center',
    },
    outerSelected: {
      borderColor: colors.accent,
    },
    inner: {
      width: INNER_SIZE,
      height: INNER_SIZE,
      borderRadius: INNER_SIZE / 2,
      backgroundColor: colors.accent,
    },
  });
}
