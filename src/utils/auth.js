// import {auth} from '../firebase';
// import {getUserDocument} from './firestore';
// import {GoogleSignin} from '../firebase';
// import i18n from '../i18n/i18n';
// import {I18nManager} from 'react-native';
// import firestore from '@react-native-firebase/firestore';

// // ✅ Real-time auth state listener
// export const checkUserAuth = (setUser, setIsLoading) => {
//   const unsubscribe = auth().onAuthStateChanged(async currentUser => {
//     try {
//       if (currentUser) {
//         const docData = await getUserDocument(currentUser.uid);

//         if (!docData) {
//           setUser(null);
//           return;
//         }

//         const lang = docData.language || 'en';
//         i18n.changeLanguage(lang);

//         const shouldBeRTL = lang === 'he';
//         if (I18nManager.isRTL !== shouldBeRTL) {
//           I18nManager.forceRTL(shouldBeRTL);
//           I18nManager.allowRTL(shouldBeRTL);
//           console.warn(
//             `App needs reload to apply ${shouldBeRTL ? 'RTL' : 'LTR'} layout.`,
//           );
//         }

//         setUser({uid: currentUser.uid, email: currentUser.email, ...docData});
//       } else {
//         i18n.changeLanguage('en');
//         I18nManager.forceRTL(false);
//         setUser(null);
//       }
//     } catch (error) {
//       console.warn('🔥 Auth error:', error);
//       i18n.changeLanguage('en');
//       I18nManager.forceRTL(false);
//       setUser(null);
//     } finally {
//       setIsLoading(false);
//     }
//   });

//   return unsubscribe;
// };

// const waitForAuthReady = async (maxRetries = 10, interval = 100) => {
//   let attempts = 0;
//   while (!auth().currentUser && attempts < maxRetries) {
//     await new Promise(res => setTimeout(res, interval));
//     attempts++;
//   }

//   if (!auth().currentUser) {
//     throw new Error('❌ Firebase Auth not initialized after sign-in.');
//   }
// };

// export const loginWithGoogle = async () => {
//   try {
//     await GoogleSignin.hasPlayServices();
//     const signInResult = await GoogleSignin.signIn();
//     const idToken = signInResult.idToken || signInResult?.data?.idToken;
//     if (!idToken) throw new Error('No ID token returned from Google');

//     const googleCredential = auth.GoogleAuthProvider.credential(idToken);
//     await auth().signInWithCredential(googleCredential);

//     // ⏳ Wait for auth().currentUser to hydrate
//     await waitForAuthReady();
//     const firebaseUser = auth().currentUser;

//     const userDocRef = firestore().collection('users').doc(firebaseUser.uid);
//     const userDocSnap = await userDocRef.get();
//     let userDoc = null;

//     if (!userDocSnap.exists) {
//       userDoc = {
//         email: firebaseUser.email,
//         profileImage: firebaseUser.photoURL || '',
//         createdAt: firestore.FieldValue.serverTimestamp(),
//       };
//       await userDocRef.set(userDoc);
//     } else {
//       userDoc = userDocSnap.data();
//     }

//     return {firebaseUser, userDoc};
//   } catch (error) {
//     console.error('❌ Google Sign-in Error:', error);
//     throw new Error(
//       error?.message || 'Google Sign-in failed. Please try again.',
//     );
//   }
// };

// // ✅ One-time auth check for splash/init
// export const initUserAuth = async () => {
//   return new Promise(resolve => {
//     const unsubscribe = auth().onAuthStateChanged(async currentUser => {
//       unsubscribe();

//       try {
//         if (!currentUser) {
//           i18n.changeLanguage('en');
//           I18nManager.forceRTL(false);
//           return resolve(null);
//         }

//         const docData = await getUserDocument(currentUser.uid);
//         if (!docData) return resolve(null);

//         const lang = docData?.language || 'en';
//         i18n.changeLanguage(lang);

//         const shouldBeRTL = lang === 'he';
//         if (I18nManager.isRTL !== shouldBeRTL) {
//           I18nManager.forceRTL(shouldBeRTL);
//           I18nManager.allowRTL(shouldBeRTL);
//           console.warn(
//             `App needs reload to apply ${shouldBeRTL ? 'RTL' : 'LTR'} layout.`,
//           );
//         }

//         resolve({uid: currentUser.uid, email: currentUser.email, ...docData});
//       } catch (err) {
//         console.warn('🔥 Error fetching user doc:', err);
//         i18n.changeLanguage('en');
//         I18nManager.forceRTL(false);
//         resolve({uid: currentUser.uid, email: currentUser.email});
//       }
//     });
//   });
// };

import {auth} from '../firebase';
import {GoogleSignin} from '../firebase';
import firestore from '@react-native-firebase/firestore';

const waitForAuthReady = async (maxRetries = 10, interval = 100) => {
  let attempts = 0;
  while (!auth().currentUser && attempts < maxRetries) {
    await new Promise(res => setTimeout(res, interval));
    attempts++;
  }

  if (!auth().currentUser) {
    throw new Error('❌ Firebase Auth not initialized after sign-in.');
  }
};

export const loginWithGoogle = async () => {
  try {
    await GoogleSignin.hasPlayServices();
    const signInResult = await GoogleSignin.signIn();
    const idToken = signInResult.idToken || signInResult?.data?.idToken;

    if (!idToken) throw new Error('❌ No ID token returned from Google');

    const googleCredential = auth.GoogleAuthProvider.credential(idToken);
    await auth().signInWithCredential(googleCredential);

    await waitForAuthReady();

    const firebaseUser = auth().currentUser;
    const userRef = firestore().collection('users').doc(firebaseUser.uid);
    const snapshot = await userRef.get();

    let userDoc = null;

    if (!snapshot.exists) {
      userDoc = {
        email: firebaseUser.email,
        profileImage: firebaseUser.photoURL || '',
        name: firebaseUser.displayName || '',
        createdAt: firestore.FieldValue.serverTimestamp(),
      };
      await userRef.set(userDoc);
    } else {
      userDoc = snapshot.data();
    }

    return {firebaseUser, userDoc};
  } catch (error) {
    console.error('❌ Google Sign-in Error:', error);
    throw new Error(
      error?.message || 'Google Sign-in failed. Please try again.',
    );
  }
};
