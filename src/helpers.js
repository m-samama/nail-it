import {Timestamp} from '@react-native-firebase/firestore';
import RNFS from 'react-native-fs';
import {PermissionsAndroid, Platform, Alert} from 'react-native';
import Share from 'react-native-share';
import CameraRoll from '@react-native-camera-roll/camera-roll';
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

export const downloadImage = async (imageUri, setDownloading) => {
  try {
    setDownloading(true);

    // ✅ Ask for permissions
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
        Alert.alert('Permission Denied', 'Media access is required.');
        setDownloading(false);
        return;
      }
    }

    // ✅ Prepare filename and destination
    const cleanUrl = imageUri.split('?')[0];
    let rawName = decodeURIComponent(cleanUrl.split('/').pop());

    // If Firebase URL includes %2F, get last segment only
    const fileName = rawName.includes('%2F')
      ? rawName.split('%2F').pop()
      : rawName;

    // 📍 Use consistent filename path
    const destinationPath = `${RNFS.TemporaryDirectoryPath}/${fileName}`;
    let sourcePath = imageUri;

    // ✅ Save local file
    if (imageUri.startsWith('file://')) {
      sourcePath = imageUri.replace('file://', '');
      await RNFS.copyFile(sourcePath, destinationPath);
    }

    // ✅ Download remote file
    else if (imageUri.startsWith('http')) {
      const result = await RNFS.downloadFile({
        fromUrl: imageUri,
        toFile: destinationPath,
      }).promise;

      if (result.statusCode !== 200) {
        throw new Error('Download failed.');
      }
    } else {
      throw new Error('Unsupported image URI.');
    }

    // ✅ Save to gallery (cross-platform)
    await CameraRoll.save(destinationPath, {type: 'photo'});

    Alert.alert('✅ Saved!', 'Image is now in your gallery.');
  } catch (error) {
    console.error('❌ Error saving image:', error);
    Alert.alert('Error', error.message || 'Failed to save image.');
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
