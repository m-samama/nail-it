/*********************
 * Imports
 *********************/

import {Timestamp} from '@react-native-firebase/firestore';
import {Platform, PermissionsAndroid, Alert} from 'react-native';
import {check, request, PERMISSIONS, RESULTS} from 'react-native-permissions';
import RNFS from 'react-native-fs';
import CameraRoll from '@react-native-camera-roll/camera-roll';

/*********************
 * GENERAL
 *********************/

/**
 * Capitalize the first letter of a string.
 */
export const Capitalize = str => {
  return str.charAt(0).toUpperCase() + str.slice(1);
};

/**
 * Convert a Firestore timestamp to a human-readable "time ago" format.
 */
export const timeAgo = timestamp => {
  if (!timestamp) return 'Unknown time';

  const now = new Date();
  let createdDate;

  // ✅ Convert Firestore Timestamp or ISO string to Date
  if (timestamp instanceof Timestamp) {
    createdDate = timestamp.toDate();
  } else if (typeof timestamp === 'string') {
    createdDate = new Date(timestamp);
  } else {
    createdDate = timestamp;
  }

  const diffMs = now - createdDate;
  const diffSeconds = Math.floor(diffMs / 1000);
  const diffMinutes = Math.floor(diffSeconds / 60);
  const diffHours = Math.floor(diffMinutes / 60);
  const diffDays = Math.floor(diffHours / 24);

  // ✅ Handle different time formats
  if (diffSeconds < 60)
    return `${diffSeconds} second${diffSeconds !== 1 ? 's' : ''} ago`;
  if (diffMinutes < 60)
    return `${diffMinutes} minute${diffMinutes !== 1 ? 's' : ''} ago`;
  if (diffHours < 24)
    return `${diffHours} hour${diffHours !== 1 ? 's' : ''} ago`;
  return `${diffDays} day${diffDays !== 1 ? 's' : ''} ago`;
};

export const requestStoragePermission = async () => {
  if (Platform.OS === 'android') {
    if (Platform.Version >= 33) {
      const res = await request(PERMISSIONS.ANDROID.READ_MEDIA_IMAGES);
      return res === RESULTS.GRANTED;
    } else {
      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE,
      );
      return granted === PermissionsAndroid.RESULTS.GRANTED;
    }
  } else {
    const res = await request(PERMISSIONS.IOS.PHOTO_LIBRARY_ADD_ONLY);
    return res === RESULTS.GRANTED;
  }
};

export const downloadImage = async (imageUrl, setLoading = () => {}) => {
  try {
    const hasPermission = await requestStoragePermission();
    if (!hasPermission) {
      Alert.alert('Permission denied', 'Cannot save image without permission.');
      return;
    }

    setLoading(true);

    const fileName = imageUrl.substring(imageUrl.lastIndexOf('/') + 1);
    const filePath = `${RNFS.CachesDirectoryPath}/${fileName}`;

    const downloadResult = await RNFS.downloadFile({
      fromUrl: imageUrl,
      toFile: filePath,
    }).promise;

    if (downloadResult.statusCode === 200) {
      await CameraRoll.save(filePath, {
        type: 'photo',
        album: 'NailIt',
      });
      Alert.alert('Saved', 'Image has been saved to your gallery.');
    } else {
      Alert.alert('Download failed', 'Unable to download image.');
    }
  } catch (err) {
    console.error('Download error:', err);
    Alert.alert('Error', 'An error occurred while saving the image.');
  } finally {
    setLoading(false);
  }
};
