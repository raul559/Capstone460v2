import type { SegmentedOption } from '@/components/ui/segmented-control';
import type { ThemePreference } from '@/providers/theme-preference';

export const THEME_OPTIONS: readonly SegmentedOption<ThemePreference>[] = [
  { label: 'System', value: 'system', icon: 'contrast' },
  { label: 'Light', value: 'light', icon: 'sun' },
  { label: 'Dark', value: 'dark', icon: 'moon' },
];

/** One-line explanation under the control for the current choice. */
export const THEME_CAPTIONS: Record<ThemePreference, string> = {
  system: 'Follows your device setting',
  light: 'Always use the light theme',
  dark: 'Always use the dark theme',
};
