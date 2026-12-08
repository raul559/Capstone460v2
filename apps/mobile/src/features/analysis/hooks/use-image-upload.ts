import { useState } from 'react';
import { Alert } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import {
  router,
  useLocalSearchParams,
} from 'expo-router';

export function useImageUpload() {
  const params = useLocalSearchParams<{ imageUri?: string }>();

  // Receive an image passed from the camera screen.
  const cameraImageUri =
    typeof params.imageUri === 'string' && params.imageUri.length > 0
      ? params.imageUri
      : null;

  // Store images selected from the photo library separately.
  const [selectedImageUri, setSelectedImageUri] =
    useState<string | null>(null);

  // Prefer the camera image when one is available.
  const imageUri = cameraImageUri ?? selectedImageUri;

  // Open the phone's photo library.
  const chooseImage = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        quality: 1,
      });

      if (result.canceled) return;

      const selectedImage = result.assets[0]?.uri;

      if (!selectedImage) {
        Alert.alert(
          'No image selected',
          'Please select a valid image and try again.'
        );
        return;
      }

      // Clear an older camera image before using the gallery image.
      router.setParams({ imageUri: undefined });
      setSelectedImageUri(selectedImage);
    } catch {
      Alert.alert(
        'Unable to select image',
        'Something went wrong while opening your photo gallery. Please try again.'
      );
    }
  };

  // Open the camera screen.
  const openCamera = () => router.push('/camera');

  // Next step: the intake questions, which upload the photo with the answers.
  const analyzePhoto = () => {
    if (!imageUri) return;
    router.push({ pathname: '/intake', params: { imageUri } });
  };

  return { imageUri, chooseImage, openCamera, analyzePhoto };
}
