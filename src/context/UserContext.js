import React, {createContext, useState, useEffect} from 'react';
import auth from '@react-native-firebase/auth';
import {I18nManager} from 'react-native';
import i18n from '../i18n/i18n';
import {getUserById} from '../utils/firestore';
import {getAndStoreFcmToken} from '../utils/getAndStoreFcmToken';

export const UserContext = createContext();

const UserProvider = ({children}) => {
  const [user, setUser] = useState(null);
  const [authState, setAuthState] = useState('loading'); // 'loading' | 'unauthenticated' | 'authenticated' | 'incomplete'

  useEffect(() => {
    const unsubscribe = auth().onAuthStateChanged(async firebaseUser => {
      if (!firebaseUser) {
        setUser(null);
        setAuthState('unauthenticated');
        return;
      }

      try {
        const userDoc = await getUserById(firebaseUser.uid);

        const isValid =
          userDoc &&
          typeof userDoc.userName === 'string' &&
          typeof userDoc.userType === 'string' &&
          typeof userDoc.language === 'string';

        if (isValid) {
          setUser({
            id: firebaseUser.uid,
            email: firebaseUser.email,
            ...userDoc,
          });
          setAuthState('authenticated');

          const lang = userDoc.language || 'en';
          i18n.changeLanguage(lang);
          await I18nManager.forceRTL(lang === 'he');
          await getAndStoreFcmToken(firebaseUser.uid);
        } else {
          // User exists in auth but profile is incomplete
          setUser({id: firebaseUser.uid, email: firebaseUser.email});
          setAuthState('incomplete');
        }
      } catch (err) {
        console.error('UserContext error:', err);
        setUser(null);
        setAuthState('unauthenticated');
      }
    });

    return unsubscribe;
  }, []);

  return (
    <UserContext.Provider value={{user, setUser, authState}}>
      {children}
    </UserContext.Provider>
  );
};

export default UserProvider;
