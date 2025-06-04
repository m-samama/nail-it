import messaging from '@react-native-firebase/messaging';
import firestore from '@react-native-firebase/firestore';

export const getAndStoreFcmToken = async userId => {
  try {
    const token = await messaging().getToken();
    console.log('🔥 Got FCM Token:', token);

    if (token) {
      await firestore().collection('users').doc(userId).update({
        fcmToken: token,
      });
      console.log('✅ FCM Token saved to Firestore');
    } else {
      console.warn(
        '⚠️ No FCM token received. Notification permission might be missing.',
      );
    }
  } catch (err) {
    console.error('❌ Failed to get or save FCM token:', err);
  }
};
