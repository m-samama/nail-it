import {auth, firestore} from '../firebase';
import {getUserDocument, createUserDocument} from './firestore';
import {GoogleSignin} from '../firebase';
import i18n from '../i18n/i18n';

export const checkUserAuth = (setUser, setIsLoading) => {
  const unsubscribe = auth().onAuthStateChanged(async currentUser => {
    if (currentUser) {
      try {
        const docData = await getUserDocument(currentUser.uid);

        // ✅ Apply user language to i18n
        const lang = docData?.language || 'en';
        i18n.changeLanguage(lang);

        setUser({
          uid: currentUser.uid,
          email: currentUser.email,
          ...docData,
        });
      } catch (error) {
        // If Firestore fails, fallback to auth user only
        i18n.changeLanguage('en'); // fallback to English
        setUser(currentUser);
      }
    } else {
      i18n.changeLanguage('en'); // logged out: default to English
      setUser(null);
    }

    setIsLoading(false);
  });

  return unsubscribe;
};

export const loginWithGoogle = async setUser => {
  try {
    await GoogleSignin.hasPlayServices();

    const signInResult = await GoogleSignin.signIn();
    console.log('SignIn result:', JSON.stringify(signInResult, null, 2));

    const idToken = signInResult.idToken || signInResult?.data?.idToken;

    if (!idToken) {
      throw new Error('Google Sign-in returned no ID token');
    }

    const googleCredential = auth.GoogleAuthProvider.credential(idToken);
    const signInResponse = await auth().signInWithCredential(googleCredential);
    console.log(signInResponse);
    const {user} = signInResponse;
    console.log('✅ Google Sign-in Successful:', user);

    let userDoc = await getUserDocument(user.uid);

    if (!userDoc) {
      const userData = {
        name: user.displayName || '',
        profileImage: user.photoURL || '',
        email: user.email,
        createdAt: firestore.FieldValue.serverTimestamp(),
      };

      await createUserDocument(user.uid, userData);
      userDoc = userData;
    }

    setUser({
      uid: user.uid,
      email: user.email,
      ...userDoc,
    });

    console.log('✅ User authenticated & data stored successfully!');
    return user;
  } catch (error) {
    console.error('❌ Google Sign-in Error:', JSON.stringify(error, null, 2));
    throw new Error(
      error?.message || 'Google Sign-in failed. Please try again.',
    );
  }
};
