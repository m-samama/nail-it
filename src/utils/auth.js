import {auth} from '../firebase';
import {getUserDocument, getUserById} from './firestore';
import {GoogleSignin} from '../firebase';
import i18n from '../i18n/i18n';
import {I18nManager} from 'react-native';
import firestore from '@react-native-firebase/firestore';

export const checkUserAuth = (setUser, setIsLoading) => {
  const unsubscribe = auth().onAuthStateChanged(async currentUser => {
    if (currentUser) {
      try {
        const docData = await getUserDocument(currentUser.uid);

        if (!docData) {
          setUser(null); // 🔥 prevent app from thinking user is onboarded
          setIsLoading(false);
          return;
        }

        // Proceed only if doc exists
        const lang = docData.language || 'en';
        i18n.changeLanguage(lang);

        const shouldBeRTL = lang === 'he';
        if (I18nManager.isRTL !== shouldBeRTL) {
          I18nManager.forceRTL(shouldBeRTL);
          I18nManager.allowRTL(shouldBeRTL);
          console.warn(
            `App needs reload to apply ${shouldBeRTL ? 'RTL' : 'LTR'} layout.`,
          );
        }

        setUser({
          uid: currentUser.uid,
          email: currentUser.email,
          ...docData,
        });
      } catch (error) {
        console.warn('🔥 Auth error:', error);
        i18n.changeLanguage('en');
        I18nManager.forceRTL(false);
        setUser(null);
      }
    } else {
      i18n.changeLanguage('en');
      I18nManager.forceRTL(false);
      setUser(null);
    }
    setIsLoading(false);
  });

  return unsubscribe;
};

export const loginWithGoogle = async () => {
  try {
    await GoogleSignin.hasPlayServices();
    const signInResult = await GoogleSignin.signIn();
    const idToken = signInResult.idToken || signInResult?.data?.idToken;
    if (!idToken) throw new Error('No ID token returned from Google');

    const googleCredential = auth.GoogleAuthProvider.credential(idToken);
    const signInResponse = await auth().signInWithCredential(googleCredential);
    const {user} = signInResponse;

    // ✅ FIXED — use Firestore directly
    const userDocSnap = await firestore()
      .collection('users')
      .doc(user.uid)
      .get();
    const userDoc = userDocSnap.exists ? userDocSnap.data() : null;

    return {firebaseUser: user, userDoc};
  } catch (error) {
    console.error('❌ Google Sign-in Error:', JSON.stringify(error, null, 2));
    throw new Error(
      error?.message || 'Google Sign-in failed. Please try again.',
    );
  }
};

export const initUserAuth = async () => {
  return new Promise(resolve => {
    const unsubscribe = auth().onAuthStateChanged(async currentUser => {
      unsubscribe(); // we only want to run this once in splash

      if (currentUser) {
        try {
          const docData = await getUserDocument(currentUser.uid);
          console.log(`auth: ${docData}`);
          if (!docData) {
            resolve(null); // 🔥 critical
            return;
          }
          const lang = docData?.language || 'en';

          i18n.changeLanguage(lang);
          const shouldBeRTL = lang === 'he';
          if (I18nManager.isRTL !== shouldBeRTL) {
            I18nManager.forceRTL(shouldBeRTL);
            I18nManager.allowRTL(shouldBeRTL);

            console.warn(
              `App needs reload to apply ${
                shouldBeRTL ? 'RTL' : 'LTR'
              } layout.`,
            );
          }

          resolve({
            uid: currentUser.uid,
            email: currentUser.email,
            ...docData,
          });
        } catch (err) {
          console.warn('🔥 Error fetching user doc:', err);
          i18n.changeLanguage('en');
          I18nManager.forceRTL(false);
          resolve({
            uid: currentUser.uid,
            email: currentUser.email,
          });
        }
      } else {
        i18n.changeLanguage('en');
        I18nManager.forceRTL(false);
        resolve(null);
      }
    });
  });
};
