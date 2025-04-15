import {auth, firestore} from '../firebase';
import {getUserDocument, createUserDocument} from './firestore';
import {GoogleSignin} from '../firebase';

export const checkUserAuth = (setUser, setIsLoading) => {
  const unsubscribe = auth().onAuthStateChanged(async currentUser => {
    if (currentUser) {
      try {
        const docData = await getUserDocument(currentUser.uid);
        setUser({
          uid: currentUser.uid,
          email: currentUser.email,
          ...docData, // Firestore data like name, profileImage, etc.
        });
      } catch (error) {
        setUser(currentUser);
      }
    } else {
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
