import { TabListProps } from 'expo-router/ui';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { type ThemePalette } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

const TAB_BAR_PADDING_TOP = 13;
const TAB_BAR_PADDING_BOTTOM = 10;
const TAB_BAR_PADDING_HORIZONTAL = 17;

export function CustomTabList({ style, ...props }: TabListProps) {
  const styles = createStyles(useTheme());
  const { bottom } = useSafeAreaInsets();

  return (
    <View
      {...props}
      style={[styles.tabBar, { paddingBottom: TAB_BAR_PADDING_BOTTOM + bottom }, style]}
    />
  );
}

function createStyles(colors: ThemePalette) {
  return StyleSheet.create({
    tabBar: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      paddingTop: TAB_BAR_PADDING_TOP,
      paddingHorizontal: TAB_BAR_PADDING_HORIZONTAL,
      backgroundColor: colors.tabBar,
      borderTopWidth: 1,
      borderTopColor: colors.background,
    },
  });
}
