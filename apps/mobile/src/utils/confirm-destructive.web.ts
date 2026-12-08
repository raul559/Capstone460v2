type ConfirmOptions = { title: string; message: string; confirmLabel: string };

/** Web: react-native-web's Alert ignores buttons, so use the browser's dialog. */
export function confirmDestructive({ title, message }: ConfirmOptions): Promise<boolean> {
  return Promise.resolve(window.confirm(`${title}\n\n${message}`));
}
