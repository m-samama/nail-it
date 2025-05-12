import './src/i18n/i18n'; // ✅ import your i18n config early
import {I18nextProvider} from 'react-i18next';
import i18n from './src/i18n/i18n';
import React, {useContext, useEffect, useState} from 'react';
import {NavigationContainer} from '@react-navigation/native';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import LoginScreen from './src/screens/LoginScreen';
import SignUpScreen from './src/screens/SignUpScreen';
import ForgotPasswordScreen from './src/screens/ForgotPasswordScreen';
import WelcomeScreen from './src/screens/WelcomeScreen';
import TabNavigator from './src/navigation/TabNavigator';
import Spinner from './src/components/Spinner';
import UserProvider, {UserContext} from './src/context/UserContext';
import UserDetailsScreen from './src/screens/userDetailsScreen';
import EditProfileScreen from './src/screens/EditProfileScreen';
import {checkUserAuth} from './src/utils/auth';
import ChatRoom from './src/screens/ChatRoom';
import ChatList from './src/screens/ChatList';
import NewChat from './src/screens/NewChat';
import CreateGroupScreen from './src/screens/CreateGroupScreen';
import EditGroupScreen from './src/screens/EditGroupScreen';
import MoodboardScreen from './src/screens/MoodboardScreen';
import SingleDesignScreen from './src/screens/SingleDesignScreen';
import InstructionsScreen from './src/screens/InstructionsScreen';
import PushNotification from 'react-native-push-notification';

const Stack = createNativeStackNavigator();

const App = () => {
  const {user, isContextReady} = useContext(UserContext);
  useEffect(() => {
    PushNotification.configure({
      onNotification: function (notification) {
        console.log('NOTIFICATION:', notification);
      },
      requestPermissions: true,
    });

    // Optional: create notification channels for Android
    PushNotification.createChannel(
      {
        channelId: 'nailit-reminders', // required for Android 8.0+
        channelName: 'Nail It Reminders',
        channelDescription: 'Reminders for nail appointments',
        importance: 4,
        vibrate: true,
      },
      created => console.log(`🔔 Notification channel created: ${created}`),
    );
  }, []); // Runs only once on mount

  if (!isContextReady) {
    return <Spinner />;
  }

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{headerShown: false, animation: 'fade'}}>
        {!user ? (
          <>
            <Stack.Screen name="Welcome" component={WelcomeScreen} />
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="SignUp" component={SignUpScreen} />
            <Stack.Screen name="UserDetails" component={UserDetailsScreen} />
            <Stack.Screen
              name="ForgotPassword"
              component={ForgotPasswordScreen}
            />
          </>
        ) : (
          <>
            <Stack.Screen name="Main" component={TabNavigator} />
            <Stack.Screen name="Instructions" component={InstructionsScreen} />
            <Stack.Screen name="SingleDesign" component={SingleDesignScreen} />
            <Stack.Screen name="EditProfile" component={EditProfileScreen} />
            <Stack.Screen name="ChatRoom" component={ChatRoom} />
            <Stack.Screen name="ChatList" component={ChatList} />
            <Stack.Screen name="NewChat" component={NewChat} />
            <Stack.Screen name="CreateGroup" component={CreateGroupScreen} />
            <Stack.Screen name="EditGroup" component={EditGroupScreen} />
            <Stack.Screen name="MoodboardScreen" component={MoodboardScreen} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};

const RootApp = () => (
  <I18nextProvider i18n={i18n}>
    <UserProvider>
      <App />
    </UserProvider>
  </I18nextProvider>
);

export default RootApp;
