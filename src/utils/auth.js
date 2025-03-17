import {auth, firestore} from '../firebase';
import {getUserDocument, createUserDocument} from './firestore';
import {GoogleSignin} from '../firebase';

export const checkUserAuth = (setUser, setIsLoading) => {
  const unsubscribe = auth().onAuthStateChanged(async currentUser => {
    if (currentUser) {
      try {
        const docData = await getUserDocument(currentUser.uid);
        setUser({...currentUser, ...docData});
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
    await GoogleSignin.hasPlayServices({showPlayServicesUpdateDialog: true});

    const signInResult = await GoogleSignin.signIn();
    let idToken = signInResult.idToken || signInResult.data?.idToken;

    if (!idToken) {
      throw new Error('No ID token found');
    }

    const googleCredential = auth.GoogleAuthProvider.credential(idToken);
    const signInResponse = await auth().signInWithCredential(googleCredential);
    const {user} = signInResponse;
    console.log('Google Sign-in Successful:', user);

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

    setUser({...user, ...userDoc});

    console.log('User authenticated & data stored successfully!');
    return user;
  } catch (error) {
    console.error('Google Sign-in Error:', error);
    throw error;
  }
};
