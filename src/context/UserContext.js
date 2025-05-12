// src/context/UserContext.js
import React, {createContext, useState, useEffect} from 'react';
import auth from '@react-native-firebase/auth';
import {getUserById, getUserDocument} from '../utils/firestore';
import {I18nManager} from 'react-native';
import i18n from '../i18n/i18n';

export const UserContext = createContext();

const UserProvider = ({children}) => {
  const [user, setUser] = useState(null);
  const [isContextReady, setIsContextReady] = useState(false);

  useEffect(() => {
    const unsubscribe = auth().onAuthStateChanged(async firebaseUser => {
      if (!firebaseUser) {
        setUser(null);
        setIsContextReady(true);
        return;
      }

      try {
        const userDoc = await getUserById(firebaseUser.uid);
        if (userDoc) {
          setUser(userDoc);

          // ✅ Set i18n language + RTL here
          const lang = userDoc.language || 'en';
          i18n.changeLanguage(lang);

          if (lang === 'he' && !I18nManager.isRTL) {
            await I18nManager.forceRTL(true);
          } else if (lang !== 'he' && I18nManager.isRTL) {
            await I18nManager.forceRTL(false);
          }
        }
      } catch (error) {
        console.error('Failed to load user context:', error);
      }

      setIsContextReady(true);
    });

    return () => unsubscribe();
  }, []);

  return (
    <UserContext.Provider value={{user, setUser, isContextReady}}>
      {children}
    </UserContext.Provider>
  );
};

export default UserProvider;
