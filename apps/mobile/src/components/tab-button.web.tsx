import { TabTriggerSlotProps } from 'expo-router/ui';
import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Icon } from '@/components/ui/icon';
import type { IconName } from '@/constants/icons';
import { FontSize, Opacity, Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

const TAB_WIDTH = 74;
const TAB_ICON_SIZE = 21;
// Material 3 navigation-bar active indicator proportions.
const INDICATOR_WIDTH = 56;
const INDICATOR_HEIGHT = 30;

type TabButtonProps = TabTriggerSlotProps & {
  icon: IconName;
};

/** Web tab: the selected tab gets a filled pill behind its icon and a bold label. */
export function TabButton({ children, isFocused, icon, ref, ...props }: TabButtonProps) {
  const colors = useTheme();
  const color = isFocused ? colors.tabIconActive : colors.tabIcon;

  return (
    <Pressable
      {...props}
      // expo-router still types this ref as View; RN 0.88's Pressable expects its element type.
      ref={ref as React.Ref<React.ComponentRef<typeof Pressable>>}
      accessibilityRole="tab"
      accessibilityState={{ selected: isFocused }}
      style={({ pressed }) => [styles.tab, pressed && styles.pressed]}
    >
      <View style={[styles.indicator, isFocused && { backgroundColor: colors.tabIndicator }]}>
        <Icon name={icon} size={TAB_ICON_SIZE} color={color} />
      </View>
      <ThemedText style={[styles.label, isFocused && styles.labelFocused, { color }]}>
        {children}
      </ThemedText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  tab: {
    width: TAB_WIDTH,
    alignItems: 'center',
    gap: Spacing.one,
  },
  pressed: {
    opacity: Opacity.pressed,
  },
  indicator: {
    width: INDICATOR_WIDTH,
    height: INDICATOR_HEIGHT,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    fontSize: FontSize.caption,
    lineHeight: FontSize.caption * 1.2,
    fontWeight: 'normal',
  },
  labelFocused: {
    fontWeight: 'bold',
  },
});
