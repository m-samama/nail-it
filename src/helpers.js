/*********************
 * Imports
 *********************/

import {Timestamp} from '@react-native-firebase/firestore';
import {captureRef} from 'react-native-view-shot';
import {ARContext} from '../context/ARContext';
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
 * AR tab-navigator
 *********************/

export const captureHand = async cameraRef => {
  if (!cameraRef?.current) {
    console.warn('No camera ref available!');
    return;
  }

  try {
    const uri = await captureRef(cameraRef, {
      format: 'jpg',
      quality: 0.9,
    });
    console.log('📸 Captured URI:', uri);
    // Do something with the URI here (save, show, send)
  } catch (err) {
    console.error('❌ Failed to capture frame:', err);
  }
};
