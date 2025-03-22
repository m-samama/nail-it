import {initializeApp, getApps} from '@react-native-firebase/app';
import auth from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';
import storage from '@react-native-firebase/storage';
import {GoogleSignin} from '@react-native-google-signin/google-signin';
import {
  API_KEY,
  AUTH_DOMAIN,
  PROJECT_ID,
  STORAGE_BUCKET,
  MESSAGING_ID,
  APP_ID,
  MEASUREMENT_ID,
  WEB_CLIENT_ID,
  IOS_CLIENT_ID,
} from '@env';

globalThis.RNFB_SILENCE_MODULAR_DEPRECATION_WARNINGS = true;

const firebaseConfig = {
  apiKey: API_KEY,
  authDomain: AUTH_DOMAIN,
  projectId: PROJECT_ID,
  storageBucket: STORAGE_BUCKET,
  messagingSenderId: MESSAGING_ID,
  appId: APP_ID,
  measurementId: MEASUREMENT_ID,
};
if (!getApps().length) {
  initializeApp(firebaseConfig);
}
// ✅ Configure Google Sign-In for iOS & Android
GoogleSignin.configure({
  webClientId: WEB_CLIENT_ID,
  offlineAccess: true,
  forceCodeForRefreshToken: true,
  iosClientId: IOS_CLIENT_ID,
});

export {auth, firestore, storage, GoogleSignin};
