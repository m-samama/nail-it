import {Text, StyleSheet, TouchableOpacity} from 'react-native';
import Header from '../components/Header';
import React, {useState, useCallback, useEffect, useContext} from 'react';
import {ScrollView, RefreshControl} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import generalStyles from '../assets/styles/generalStyles';
import {auth} from '../firebase';
import {getDesigns, updateDesignTags} from '../utils/firestore';
import {GoogleSignin} from '../firebase';
import {UserContext} from '../context/UserContext';

const NotificationScreen = () => {
  const navigation = useNavigation();
  const [refreshing, setRefreshing] = useState(false);
  const {setUser} = useContext(UserContext);
  const fullSignOut = async () => {
    try {
      // Try revoking Google access (ignore failure)
      try {
        await GoogleSignin.revokeAccess();
      } catch (e) {
        console.warn(
          'Google revokeAccess failed (probably not signed in):',
          e.message,
        );
      }

      // Try signing out from Google (ignore failure)
      try {
        await GoogleSignin.signOut();
      } catch (e) {
        console.warn(
          'Google signOut failed (probably not signed in):',
          e.message,
        );
      }

      // Firebase sign out always runs
      await auth().signOut();

      // Clear your app-level state
      setUser(null);
      console.log('✅ Full logout complete!');
    } catch (error) {
      console.error('❌ Sign out completely failed:', error);
    }
  };
  const onRefresh = useCallback(() => {
    if (refreshing) return;

    setRefreshing(true);

    setTimeout(() => {
      navigation.reset({
        index: 0,
        routes: [{name: 'Home'}],
      });

      setRefreshing(false);
    }, 1500);
  }, [refreshing, navigation]);

  const handleLogout = async () => {
    try {
      await fullSignOut();
      // await auth().signOut();
      console.log('User logged out successfully!');
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  return (
    <ScrollView
      contentContainerStyle={styles.container}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh} //
          colors={['#C85D7C']} //
          tintColor={'#C85D7C'} //
        />
      }>
      <Header />
      <Text style={styles.text}>Pull down to refresh the app!</Text>
      <TouchableOpacity
        style={[generalStyles.button, generalStyles.buttonMain]}
        onPress={() => handleLogout()}>
        <Text style={generalStyles.buttonText}>Log Out</Text>
      </TouchableOpacity>
      <Text>Notification Screen</Text>
      <TouchableOpacity
        onPress={() => navigation.navigate('Home', {screen: 'ARScreen'})}>
        <Text>Go To AR</Text>
      </TouchableOpacity>
      <TouchableOpacity
        onPress={() => {
          navigation.navigate('fontTest');
        }}>
        <Text>Go to test font </Text>
      </TouchableOpacity>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    // marginTop: 120,
  },
});

export default NotificationScreen;
