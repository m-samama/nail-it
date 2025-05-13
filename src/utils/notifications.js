import messaging from '@react-native-firebase/messaging';
import notifee, {AndroidImportance, TriggerType} from '@notifee/react-native';
import {PermissionsAndroid, Platform} from 'react-native';

export const scheduleTestNotifications = async (
  userName = 'your nail artist',
) => {
  const now = Date.now();

  const triggers = [
    {label: '30 sec', msFromNow: 30 * 1000},
    {label: '1 min', msFromNow: 60 * 1000},
    {label: '1.5 min', msFromNow: 90 * 1000},
  ];

  for (const {label, msFromNow} of triggers) {
    await notifee.createTriggerNotification(
      {
        title: '💅 Upcoming Appointment',
        body: `Reminder in ${label} with ${userName}`,
        android: {
          channelId: 'default',
          importance: AndroidImportance.HIGH,
        },
      },
      {
        type: TriggerType.TIMESTAMP,
        timestamp: now + msFromNow,
      },
    );
  }

  console.log('✅ Scheduled test notifications');
};

export const initializeNotifications = async () => {
  try {
    // iOS: request permission to show notifications
    if (Platform.OS === 'ios') {
      await notifee.requestPermission();
    }

    // Firebase Messaging: request permission (cross-platform)
    const authStatus = await messaging().requestPermission();
    const enabled =
      authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
      authStatus === messaging.AuthorizationStatus.PROVISIONAL;

    if (enabled) {
      const token = await messaging().getToken();
      console.log('📲 FCM Token:', token);
      // TODO: Save token to backend or Firestore
    }

    // Android: create notification channel
    if (Platform.OS === 'android') {
      await notifee.createChannel({
        id: 'default',
        name: 'Default Channel',
        importance: AndroidImportance.HIGH,
      });
    }
  } catch (err) {
    console.error('🔥 Notification Init Error:', err);
  }
};
export const requestNotificationPermission = async () => {
  if (Platform.OS === 'android' && Platform.Version >= 33) {
    const granted = await PermissionsAndroid.request(
      PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS,
    );
    console.log('🔐 Notification permission result:', granted);
    if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
      console.warn('❌ Notification permission denied');
    }
  }
};
