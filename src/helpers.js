import {Timestamp} from '@react-native-firebase/firestore';
import {Platform, PermissionsAndroid, Alert, Linking} from 'react-native';
import RNFS from 'react-native-fs';
import {request, PERMISSIONS, RESULTS} from 'react-native-permissions';
import {Share} from 'react-native';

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

const getFileName = uri => {
  const clean = uri.split('?')[0];
  return decodeURIComponent(clean.split('/').pop());
};

export const downloadImage = async (imageUri, setDownloading) => {
  try {
    setDownloading(true);
    const fileName = getFileName(imageUri);

    // 1. Permissions
    if (Platform.OS === 'android') {
      const permission =
        Platform.Version >= 33
          ? PERMISSIONS.ANDROID.READ_MEDIA_IMAGES
          : PERMISSIONS.ANDROID.WRITE_EXTERNAL_STORAGE;

      const granted = await PermissionsAndroid.request(permission);
      if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
        Alert.alert('Permission Denied', 'Storage permission is required.');
        return;
      }
    } else {
      const status = await request(PERMISSIONS.IOS.MEDIA_LIBRARY);
      if (status !== RESULTS.GRANTED) {
        Alert.alert('Permission Denied', 'Media Library access required.');
        return;
      }
    }

    // 2. Define final path
    const destinationPath =
      Platform.OS === 'android'
        ? `${RNFS.PicturesDirectoryPath}/NailIt/${fileName}`
        : `${RNFS.TemporaryDirectoryPath}${fileName}`; // iOS: temp path to share

    // 3. Ensure folder exists (Android)
    if (Platform.OS === 'android') {
      const folder = `${RNFS.PicturesDirectoryPath}/NailIt`;
      const exists = await RNFS.exists(folder);
      if (!exists) {
        await RNFS.mkdir(folder);
      }
    }

    // 4. Download or copy file
    if (imageUri.startsWith('file://')) {
      const source = imageUri.replace('file://', '');
      await RNFS.copyFile(source, destinationPath);
    } else {
      const result = await RNFS.downloadFile({
        fromUrl: imageUri,
        toFile: destinationPath,
      }).promise;

      if (result.statusCode !== 200) {
        throw new Error('Download failed.');
      }
    }

    // 5. iOS: Open native save/share menu
    if (Platform.OS === 'ios') {
      await Share.open({
        url: 'file://' + destinationPath,
        type: 'image/jpeg',
      });
    }

    Alert.alert('✅ Saved!', 'Image is now in your gallery or saved folder.');
  } catch (err) {
    console.error('❌ Download failed:', err);
    Alert.alert('Error', err.message || 'Failed to download image.');
  } finally {
    setDownloading(false);
  }
};

export const shareToWhatsApp = async (
  imageUri,
  message = 'Check out this nail design!',
) => {
  try {
    const shareOptions = {
      url: imageUri,
      social: Share.Social.WHATSAPP,
      message,
    };
    await Share.shareSingle(shareOptions);
  } catch (error) {
    console.log('❌ WhatsApp share error:', error);
    Alert.alert('Error', 'Unable to share to WhatsApp.');
  }
};
