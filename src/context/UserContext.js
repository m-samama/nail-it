import React, {createContext, useState, useEffect} from 'react';
import auth from '@react-native-firebase/auth';
import {I18nManager} from 'react-native';
import i18n from '../i18n/i18n';
import {getUserById, updateUserActivity} from '../utils/firestore';
import {getAndStoreFcmToken} from '../utils/getAndStoreFcmToken';

export const UserContext = createContext();

const UserProvider = ({children}) => {
  const [user, setUser] = useState(null);
  const [authState, setAuthState] = useState('loading'); // 'loading' | 'unauthenticated' | 'incomplete' | 'authenticated'
  const [onboardingParams, setOnboardingParams] = useState(null);

  useEffect(() => {
    const unsubscribe = auth().onAuthStateChanged(async firebaseUser => {
      if (!firebaseUser) {
        setUser(null);
        setAuthState('unauthenticated');
        return;
      }

      try {
        const userDoc = await getUserById(firebaseUser.uid);
        console.log('🧾 Loaded userDoc:', userDoc);
        const hasProfile = userDoc?.isProfileComplete === true;

        if (hasProfile) {
          // 🎯 Fully onboarded
          setUser({
            id: firebaseUser.uid,
            email: firebaseUser.email,
            ...userDoc,
          });
          setAuthState('authenticated');

          const lang = userDoc.language || 'en';
          i18n.changeLanguage(lang);
          I18nManager.allowRTL(lang === 'he');
          I18nManager.forceRTL(lang === 'he');

          await getAndStoreFcmToken(firebaseUser.uid);
          await updateUserActivity(firebaseUser.uid);
        } else if (onboardingParams) {
          // 🔐 Only go to 'incomplete' if onboardingParams exist
          setUser({
            id: firebaseUser.uid,
            email: firebaseUser.email,
            displayName: firebaseUser.displayName || '',
            photoURL: firebaseUser.photoURL || '',
          });
          setAuthState('incomplete');
        } else {
          console.warn(
            '⚠️ Incomplete profile but no onboardingParams — skipping setAuthState',
          );
        }
      } catch (error) {
        console.error('❌ UserContext failed:', error);
        setUser(null);
        setAuthState('unauthenticated');
      }
    });

    return unsubscribe;
  }, []);

  return (
    <UserContext.Provider
      value={{
        user,
        setUser,
        authState,
        setAuthState,
        onboardingParams,
        setOnboardingParams,
      }}>
      {children}
    </UserContext.Provider>
  );
};

export default UserProvider;
