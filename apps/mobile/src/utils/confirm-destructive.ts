import { Alert } from 'react-native';

type ConfirmOptions = { title: string; message: string; confirmLabel: string };

/** Native confirmation with a destructive button; resolves true only on confirm. */
export function confirmDestructive({ title, message, confirmLabel }: ConfirmOptions): Promise<boolean> {
  return new Promise((resolve) => {
    Alert.alert(
      title,
      message,
      [
        { text: 'Cancel', style: 'cancel', onPress: () => resolve(false) },
        { text: confirmLabel, style: 'destructive', onPress: () => resolve(true) },
      ],
      { cancelable: true, onDismiss: () => resolve(false) },
    );
  });
}
