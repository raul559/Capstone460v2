import type { Href } from 'expo-router';

import type { IconName } from '@/constants/icons';

type AppTab = {
  /** Route file name inside `src/app/(tabs)/`. */
  name: string;
  href: Href;
  label: string;
  icon: IconName;
};

/** Bottom tab bar entries, shared by the native and web tab layouts. */
export const APP_TABS = [
  { name: 'index', href: '/', label: 'Home', icon: 'house' },
  { name: 'questionnaire', href: '/questionnaire', label: 'Questionnaire', icon: 'clipboard' },
  { name: 'scan', href: '/scan', label: 'Analyze', icon: 'scanLine' },
  { name: 'account', href: '/account', label: 'Account', icon: 'circleUserRound' },
] as const satisfies readonly AppTab[];
