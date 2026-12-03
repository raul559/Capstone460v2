import { NativeTabs } from 'expo-router/native-tabs';

import { APP_TABS } from '@/constants/app-tabs';
import { Icons } from '@/constants/icons';
import { FontSize } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export default function AppTabs() {
  const colors = useTheme();

  return (
    <NativeTabs
      backgroundColor={colors.tabBar}
      // Android draws this as the Material pill behind the selected icon; iOS has no indicator.
      indicatorColor={colors.tabIndicator}
      iconColor={{ default: colors.tabIcon, selected: colors.tabIconActive }}
      labelStyle={{
        default: { color: colors.tabIcon, fontSize: FontSize.caption },
        selected: { color: colors.tabIconActive, fontWeight: 'bold' },
      }}
    >
      {APP_TABS.map((tab) => (
        <NativeTabs.Trigger key={tab.name} name={tab.name}>
          <NativeTabs.Trigger.Label>{tab.label}</NativeTabs.Trigger.Label>
          <NativeTabs.Trigger.Icon sf={Icons[tab.icon].sf} md={Icons[tab.icon].material} />
        </NativeTabs.Trigger>
      ))}
    </NativeTabs>
  );
}
