import notifee, {AndroidImportance, TriggerType} from '@notifee/react-native';
import messaging from '@react-native-firebase/messaging';
import {Platform, PermissionsAndroid} from 'react-native';

export const initializeNotifications = async () => {
  try {
    // Android 13+ needs runtime POST_NOTIFICATIONS permission
    if (Platform.OS === 'android' && Platform.Version >= 33) {
      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS,
      );
      if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
        console.warn('❌ POST_NOTIFICATIONS denied');
        return;
      }
    }

    // iOS: register device for remote messages
    if (Platform.OS === 'ios') {
      await messaging().registerDeviceForRemoteMessages();
      await notifee.requestPermission();
    }

    // Firebase Messaging permission (cross-platform)
    const authStatus = await messaging().requestPermission();
    const enabled =
      authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
      authStatus === messaging.AuthorizationStatus.PROVISIONAL;

    if (enabled) {
      const token = await messaging().getToken();
      console.log('📲 FCM Token:', token);
      // TODO: Save token to backend or Firestore
    }

    // Notifee: create default channel for Android
    if (Platform.OS === 'android') {
      await notifee.createChannel({
        id: 'default',
        name: 'Default Channel',
        importance: AndroidImportance.HIGH,
      });
    }

    console.log('✅ Notifications initialized');
  } catch (err) {
    console.error('🔥 Notification Init Error:', err);
  }
};

export const scheduleAppointmentNotifications = async (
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
        android: {channelId: 'default'},
      },
      {
        type: TriggerType.TIMESTAMP,
        timestamp: now + msFromNow,
      },
    );
  }

  console.log('✅ Appointment notifications scheduled');
};

export const listenToForegroundMessages = () => {
  messaging().onMessage(async remoteMessage => {
    console.log('📨 Foreground FCM:', remoteMessage);

    await notifee.displayNotification({
      title: remoteMessage.notification?.title || '📩 New Message',
      body: remoteMessage.notification?.body || '',
      android: {
        channelId: 'default',
      },
    });
  });
};
