/*********************
 * Imports
 *********************/

import {Timestamp} from '@react-native-firebase/firestore';
import {Platform, PermissionsAndroid, Alert} from 'react-native';
import {check, request, PERMISSIONS, RESULTS} from 'react-native-permissions';
import RNFS from 'react-native-fs';
import Share from 'react-native-share';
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

/*********************
 * Permissions
 *********************/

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

/*********************
 * Gallery
 *********************/
export const saveImageToGallery = async (imageUrl, setLoading = () => {}) => {
  try {
    if (Platform.OS !== 'android') return;

    setLoading(true);

    const version = Platform.constants?.Release || Platform.Version;

    let hasPermission = true;

    if (parseInt(version) < 13) {
      const permission = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE,
      );

      hasPermission = permission === PermissionsAndroid.RESULTS.GRANTED;
    }

    if (!hasPermission) {
      Alert.alert('Permission Denied', 'Cannot save image without permission.');
      return;
    }

    const fileName = imageUrl.split('/').pop()?.split('?')[0] || 'nail.jpg';
    const destPath = `${
      RNFS.DownloadDirectoryPath
    }/NailIt_${Date.now()}_${fileName}`;

    const res = await RNFS.downloadFile({
      fromUrl: imageUrl,
      toFile: destPath,
    }).promise;

    if (res.statusCode === 200) {
      Alert.alert('Saved', 'Image saved to Downloads folder!');
    } else {
      Alert.alert('Error', 'Download failed.');
    }
  } catch (e) {
    console.error('Error saving image:', e);
    Alert.alert('Error', 'Could not save image.');
  } finally {
    setLoading(false);
  }
};
