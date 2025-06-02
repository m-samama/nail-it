import {auth, firestore} from '../firebase';
import {getUserDocument, createUserDocument, getUserById} from './firestore';
import {GoogleSignin} from '../firebase';
import i18n from '../i18n/i18n';
import {I18nManager} from 'react-native';

export const checkUserAuth = (setUser, setIsLoading) => {
  const unsubscribe = auth().onAuthStateChanged(async currentUser => {
    if (currentUser) {
      try {
        const docData = await getUserDocument(currentUser.uid);
        const lang = docData?.language || 'en';

        // Set language in i18n
        i18n.changeLanguage(lang);

        // Enable or disable RTL based on language
        const shouldBeRTL = lang === 'he';
        if (I18nManager.isRTL !== shouldBeRTL) {
          I18nManager.forceRTL(shouldBeRTL);
          I18nManager.allowRTL(shouldBeRTL);

          // ✅ Forcing layout direction change requires app reload
          console.warn(
            `App needs reload to apply ${
              shouldBeRTL ? 'RTL' : 'LTR'
            } layout. Restart manually.`,
          );
        }

        setUser({
          uid: currentUser.uid,
          email: currentUser.email,
          ...docData,
        });
      } catch (error) {
        i18n.changeLanguage('en');
        I18nManager.forceRTL(false);
        setUser(currentUser);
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

    // Check if Firestore user document exists
    const userDoc = await getUserById(user.uid);

    return {firebaseUser: user, userDoc}; // Send both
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
