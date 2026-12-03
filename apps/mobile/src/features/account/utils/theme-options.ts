import type { IconName } from '@/constants/icons';
import type { ThemePreference } from '@/providers/theme-preference';

export const THEME_OPTIONS: { label: string; value: ThemePreference; icon: IconName }[] = [
  { label: 'System Default', value: 'system', icon: 'smartphone' },
  { label: 'Light Mode', value: 'light', icon: 'sun' },
  { label: 'Dark Mode', value: 'dark', icon: 'moon' },
];
