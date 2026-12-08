import { StyleSheet, View } from 'react-native';

import { Icon } from '@/components/ui/icon';
import type { IconName } from '@/constants/icons';
import { Layout, Radius, type ThemePalette } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

const ICON_TO_TILE_RATIO = 0.5;

type IconTileProps = {
  icon: IconName;
  /** Tile width and height. Defaults to the 36 pt icon-button size. */
  size?: number;
  /** `round` draws a circle, e.g. the profile avatar. */
  shape?: 'square' | 'round';
};

/** Decorative accent square (or circle) holding a light icon, e.g. the chat avatar or upload tile. */
export function IconTile({ icon, size = Layout.iconButton, shape = 'square' }: IconTileProps) {
  const colors = useTheme();
  const styles = createStyles(colors);
  const borderRadius = shape === 'round' ? size / 2 : Radius.control;

  return (
    <View style={[styles.tile, { width: size, height: size, borderRadius }]}>
      <Icon name={icon} size={Math.round(size * ICON_TO_TILE_RATIO)} color={colors.onAccent} />
    </View>
  );
}

function createStyles(colors: ThemePalette) {
  return StyleSheet.create({
    tile: {
      backgroundColor: colors.accent,
      alignItems: 'center',
      justifyContent: 'center',
    },
  });
}
