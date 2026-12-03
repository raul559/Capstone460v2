/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://reactnativeunistyles.vercel.app), etc.
 */

import '@/global.css';

import { Platform } from 'react-native';

export const Colors = {
  light: {
    text: '#1F242C',
    background: '#D0D6E1',
    backgroundElement: '#EFF1F4',
    backgroundSelected: '#E0E1E6',
    textSecondary: '#3B4351',
    accent: '#3E839C',
    border: '#C2CAD5',
    white: '#FFFFFF',
    danger: '#B84A4A',
    onAccent: '#EFF1F4',
    tabBar: '#000000',
    // Inactive tabs are muted so the selected tab (white on the indicator) stands out.
    tabIcon: '#8B95A5',
    tabIconActive: '#FFFFFF',
    tabIndicator: '#3E839C',
  },
  dark: {
    text: '#F4F7FA',
    background: '#111820',
    backgroundElement: '#1D2732',
    backgroundSelected: '#2E3B49',
    textSecondary: '#B0BAC6',
    accent: '#69AFC5',
    border: '#354454',
    white: '#FFFFFF',
    danger: '#F07878',
    onAccent: '#F4F7FA',
    tabBar: '#000000',
    // Inactive tabs are muted so the selected tab (white on the indicator) stands out.
    tabIcon: '#8B95A5',
    tabIconActive: '#FFFFFF',
    tabIndicator: '#3E839C',
  },
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

/** The full color set for the active scheme, as returned by `useTheme()`. */
export type ThemePalette = (typeof Colors)[keyof typeof Colors];

export const Fonts = Platform.select({
  ios: {
    /** iOS `UIFontDescriptorSystemDesignDefault` */
    sans: 'system-ui',
    /** iOS `UIFontDescriptorSystemDesignSerif` */
    serif: 'ui-serif',
    /** iOS `UIFontDescriptorSystemDesignRounded` */
    rounded: 'ui-rounded',
    /** iOS `UIFontDescriptorSystemDesignMonospaced` */
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: 'var(--font-display)',
    serif: 'var(--font-serif)',
    rounded: 'var(--font-rounded)',
    mono: 'var(--font-mono)',
  },
});

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

/** Type scale from the Figma "Components" page, in points. */
export const FontSize = {
  caption: 10,
  footnote: 11,
  small: 12,
  label: 13,
  body: 14,
  button: 15,
  heading: 18,
  wordmark: 20,
  pageTitle: 27,
  display: 32,
} as const;

/** Line heights for multi-line copy (the design uses 1.42 for body text). */
export const LineHeight = {
  small: 17,
  body: 20,
  pageTitle: 31,
  display: 35,
} as const;

export const Radius = {
  brand: 10,
  control: 11,
  card: 12,
  panel: 18,
  pill: 100,
} as const;

/** Fixed sizes and paddings shared by the screen layout and its building blocks. */
export const Layout = {
  screenPadding: 24,
  screenPaddingTop: 12,
  screenPaddingBottom: 20,
  screenGap: 15,
  cardPadding: 14,
  cardGap: 10,
  iconButton: 36,
  pillHeight: 50,
  pillPaddingHorizontal: 17,
} as const;

const DROP_SHADOW = '0px 4px 4px 0px rgba(0, 0, 0, 0.25)';
const INSET_SHADOW = 'inset 0px 4px 4px 0px rgba(0, 0, 0, 0.25)';

export const Shadows = {
  card: DROP_SHADOW,
  pill: `${DROP_SHADOW}, ${INSET_SHADOW}`,
} as const;

/** Opacity for pressed feedback, disabled controls, and options with no backing service yet. */
export const Opacity = {
  pressed: 0.75,
  unavailable: 0.6,
  disabled: 0.5,
} as const;
