import type { AndroidSymbol, SFSymbol } from 'expo-symbols';

type IconGlyph = {
  /** SF Symbol rendered on iOS. */
  sf: SFSymbol;
  /** Material Symbol rendered on Android and web. */
  material: AndroidSymbol;
};

/**
 * The one place that maps the design's Lucide icon names to platform symbols.
 * Keys follow the Lucide names used in the Figma file so designers and
 * developers can talk about the same icon. Keep the keys in alphabetical order.
 */
export const Icons = {
  arrowLeft: { sf: 'arrow.left', material: 'arrow_back' },
  arrowRight: { sf: 'arrow.right', material: 'arrow_forward' },
  arrowUp: { sf: 'arrow.up', material: 'arrow_upward' },
  bell: { sf: 'bell', material: 'notifications' },
  camera: { sf: 'camera', material: 'photo_camera' },
  check: { sf: 'checkmark', material: 'check' },
  chevronRight: { sf: 'chevron.right', material: 'chevron_right' },
  circleHelp: { sf: 'questionmark.circle', material: 'help' },
  circleUserRound: { sf: 'person.crop.circle', material: 'account_circle' },
  clipboard: { sf: 'list.clipboard', material: 'assignment' },
  contrast: { sf: 'circle.lefthalf.filled', material: 'contrast' },
  ellipsis: { sf: 'ellipsis', material: 'more_horiz' },
  expand: { sf: 'arrow.up.left.and.arrow.down.right', material: 'open_in_full' },
  fileText: { sf: 'doc.text', material: 'description' },
  history: { sf: 'clock.arrow.circlepath', material: 'history' },
  house: { sf: 'house', material: 'home' },
  image: { sf: 'photo', material: 'image' },
  imagePlus: { sf: 'photo.badge.plus', material: 'add_photo_alternate' },
  info: { sf: 'info.circle', material: 'info' },
  keyRound: { sf: 'key', material: 'key' },
  logOut: { sf: 'rectangle.portrait.and.arrow.right', material: 'logout' },
  messageCircle: { sf: 'bubble.left.and.bubble.right', material: 'forum' },
  moon: { sf: 'moon', material: 'dark_mode' },
  scan: { sf: 'viewfinder', material: 'crop_free' },
  scanEye: { sf: 'dot.viewfinder', material: 'center_focus_strong' },
  scanLine: { sf: 'text.viewfinder', material: 'document_scanner' },
  settings: { sf: 'gearshape', material: 'settings' },
  smartphone: { sf: 'iphone', material: 'smartphone' },
  squareQuestion: { sf: 'questionmark.square', material: 'help_center' },
  sun: { sf: 'sun.max', material: 'light_mode' },
  thumbsDown: { sf: 'hand.thumbsdown', material: 'thumb_down' },
  thumbsUp: { sf: 'hand.thumbsup', material: 'thumb_up' },
  user: { sf: 'person', material: 'person' },
  userX: { sf: 'person.crop.circle.badge.xmark', material: 'person_off' },
  x: { sf: 'xmark', material: 'close' },
} as const satisfies Record<string, IconGlyph>;

export type IconName = keyof typeof Icons;
