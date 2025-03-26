import {Timestamp} from '@react-native-firebase/firestore';
import RNFS from 'react-native-fs';
import {PermissionsAndroid, Platform, Alert} from 'react-native';
import Share from 'react-native-share';
import CameraRoll from '@react-native-camera-roll/camera-roll';
import {check, request, PERMISSIONS, RESULTS} from 'react-native-permissions';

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

const isLocalFile = uri => uri.startsWith('file://');

// ✅ Helper: extract safe filename
const extractFileName = uri => {
  const cleanUrl = uri.split('?')[0];
  const lastSegment = decodeURIComponent(cleanUrl.split('/').pop());
  return lastSegment.includes('%2F')
    ? lastSegment.replace(/%2F/g, '_')
    : lastSegment;
};

// ✅ Final function
export const downloadImage = async (imageUri, setDownloading) => {
  try {
    setDownloading(true);

    const fileName = extractFileName(imageUri);
    const isLocal = isLocalFile(imageUri);
    const destPath = `${RNFS.CachesDirectoryPath}/${fileName}`;

    // ✅ Permissions
    if (Platform.OS === 'android') {
      const granted =
        Platform.Version >= 33
          ? await PermissionsAndroid.request(
              PermissionsAndroid.PERMISSIONS.READ_MEDIA_IMAGES,
            )
          : await PermissionsAndroid.request(
              PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE,
            );
      if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
        Alert.alert('Permission Required', 'Please allow storage permission.');
        return;
      }
    }

    if (Platform.OS === 'ios') {
      const status = await request(PERMISSIONS.IOS.PHOTO_LIBRARY_ADD_ONLY);
      if (status !== RESULTS.GRANTED) {
        Alert.alert('Permission Required', 'Please allow photo access.');
        return;
      }
    }

    // ✅ Copy or download
    if (isLocal) {
      const src = imageUri.replace('file://', '');
      await RNFS.copyFile(src, destPath);
    } else {
      const result = await RNFS.downloadFile({
        fromUrl: imageUri,
        toFile: destPath,
      }).promise;
      if (result.statusCode !== 200) {
        throw new Error('Failed to download image.');
      }
    }

    // ✅ Save to Gallery
    await CameraRoll.save(destPath, {type: 'photo'});
    Alert.alert('✅ Saved!', 'Image has been added to your gallery.');
  } catch (err) {
    console.error('❌ Download Error:', err);
    Alert.alert('Error', err.message || 'Failed to save image.');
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
