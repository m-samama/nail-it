// src/screens/SplashScreen.js
import React, {useEffect, useContext} from 'react';
import {View, Text, Image, StyleSheet} from 'react-native';
import {UserContext} from '../context/UserContext';
import {ARContext} from '../context/ARContext';
import {preloadAssets} from '../utils/preloadAssets'; // Your existing icon preloader
import {getUserById} from '../utils/firestore';
import {useNavigation} from '@react-navigation/native';
import {useTranslation} from 'react-i18next';
import {initUserAuth} from '../utils/auth'; // 👈 import here
import PreloadImages from '../components/PreloadImages';
import {
  getUserUploadedDesigns,
  getLikedDesigns,
  getViewedDesigns,
  getUserMoodboardsList,
  getUserGroupChats,
} from '../utils/firestore';
const SplashScreen = () => {
  const {setUser, setIsContextReady} = useContext(UserContext);
  const {setIsOnARScreen} = useContext(ARContext);
  const navigation = useNavigation();
  const {t, i18n} = useTranslation();
  const preloadImageUris = async (uris = []) => {
    try {
      const tasks = uris.map(uri => Image.prefetch(uri));
      await Promise.all(tasks);
      console.log(`✅ Preloaded ${uris.length} images`);
    } catch (e) {
      console.warn('⚠️ Image preload failed:', e);
    }
  };
  useEffect(() => {
    const bootstrap = async () => {
      try {
        await preloadAssets(); // icons

        const userData = await initUserAuth(); // sets lang + RTL
        if (userData) {
          setUser(userData);

          const [uploaded, liked, viewed, moodboards, groups] =
            await Promise.all([
              getUserUploadedDesigns(userData.id),
              getLikedDesigns(userData.id),
              getViewedDesigns(userData.id),
              getUserMoodboardsList(userData.id),
              getUserGroupChats(userData.id),
            ]);

          // Optionally: store them in context or local cache here
          // For now, just preload images
          const designUrls = uploaded
            .concat(liked, viewed)
            .map(d => d.imageUrl);
          const moodboardUrls = moodboards.map(m => m.imageUrl);
          const groupUrls = groups.map(g => g.groupImage).filter(Boolean);

          await preloadImageUris([
            ...designUrls,
            ...moodboardUrls,
            ...groupUrls,
          ]);
        }

        setIsContextReady(true);
        navigation.replace('Main');
      } catch (err) {
        console.error('❌ Splash bootstrap failed:', err);
        setUser(null);
        setIsContextReady(true);
        navigation.replace('Login');
      }
    };

    bootstrap();
  }, []);

  return (
    <View style={styles.container}>
      <Image
        source={require('../assets/icons/logo.png')}
        style={styles.logo}
        resizeMode="contain"
      />
      <Text style={styles.title}>{t('App.loading')}</Text>
      <PreloadImages /> {/* 👈 this forces caching */}
    </View>
  );
};

export default SplashScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logo: {
    height: 100,
    width: 100,
    marginBottom: 20,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: '#C85D7C',
  },
});
