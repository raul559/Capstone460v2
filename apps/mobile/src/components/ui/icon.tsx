import { SymbolView } from 'expo-symbols';
import type { ColorValue, StyleProp, ViewStyle } from 'react-native';

import { Icons, type IconName } from '@/constants/icons';
import { useTheme } from '@/hooks/use-theme';

type IconProps = {
  name: IconName;
  size?: number;
  /** Defaults to the theme text color, matching the design's "Icons" style. */
  color?: ColorValue;
  style?: StyleProp<ViewStyle>;
};

/** Decorative icon. Give the surrounding control the accessibility label. */
export function Icon({ name, size = 20, color, style }: IconProps) {
  const theme = useTheme();
  const glyph = Icons[name];

  return (
    <SymbolView
      name={{ ios: glyph.sf, android: glyph.material, web: glyph.material }}
      size={size}
      tintColor={color ?? theme.text}
      style={style}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    />
  );
}
