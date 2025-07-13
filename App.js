import './src/i18n/i18n';
import {I18nextProvider} from 'react-i18next';
import i18n from './src/i18n/i18n';
import React, {useContext, useEffect} from 'react';
import {NavigationContainer} from '@react-navigation/native';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import LoginScreen from './src/screens/LoginScreen';
import SignUpScreen from './src/screens/SignUpScreen';
import ForgotPasswordScreen from './src/screens/ForgotPasswordScreen';
import WelcomeScreen from './src/screens/WelcomeScreen';
import Spinner from './src/components/Spinner';
import UserProvider, {UserContext} from './src/context/UserContext';
import UserDetailsScreen from './src/screens/userDetailsScreen';
import ChatRoom from './src/screens/ChatRoom';
import ChatList from './src/screens/ChatList';
import NewChat from './src/screens/NewChat';
import CreateGroupScreen from './src/screens/CreateGroupScreen';
import EditGroupScreen from './src/screens/EditGroupScreen';
import MoodboardScreen from './src/screens/MoodboardScreen';
import InstructionsScreen from './src/screens/InstructionsScreen';
import {ARProvider} from './src/context/ARContext';
import {ARContext} from './src/context/ARContext';
import MainTabs from './src/navigation/MainTabs';
import {navigationRef} from './src/navigation/navigationService';
import UploadPreviewScreen from './src/screens/UploadPreviewScreen';
import SplashScreen from './src/screens/SplashScreen';
import messaging from '@react-native-firebase/messaging';
import notifee, {AndroidImportance} from '@notifee/react-native';
import WebViewScreen from './src/screens/WebViewScreen';
import DesignPickerScreen from './src/screens/DesignPickerScreen';
import {GestureHandlerRootView} from 'react-native-gesture-handler';
import {EventType} from '@notifee/react-native';
const Stack = createNativeStackNavigator();

const App = () => {
  const {authState, user} = useContext(UserContext);
  const {setIsOnARScreen} = useContext(ARContext);

  const handleNavStateChange = state => {
    const getActiveRouteName = navState => {
      const route = navState.routes[navState.index];
      return route.state ? getActiveRouteName(route.state) : route.name;
    };
    const current = getActiveRouteName(state);
    setIsOnARScreen(current === 'ARScreen');
  };
  useEffect(() => {
    const setupChannel = async () => {
      await notifee.requestPermission(); // optional but good to have
      await notifee.createChannel({
        id: 'default',
        name: 'Default Channel',
        importance: AndroidImportance.HIGH,
      });
      console.log('🔊 Notification channel created');
    };

    setupChannel();
  }, []);

  useEffect(() => {
    if (authState !== 'authenticated') return;

    const unsubscribe = messaging().onNotificationOpenedApp(remoteMessage => {
      if (remoteMessage?.data) {
        const {type, designId, chatId} = remoteMessage.data;

        if (type === 'like' && designId) {
          navigationRef.current?.navigate('SingleDesign', {designId});
        } else if (type === 'chat' && chatId) {
          navigationRef.current?.navigate('ChatRoom', {chatId});
        } else if (type === 'inactivity') {
          navigationRef.current?.navigate('HomeMain');
        }
      }
    });

    messaging()
      .getInitialNotification()
      .then(remoteMessage => {
        if (remoteMessage?.data) {
          const {type, designId, chatId} = remoteMessage.data;

          if (type === 'like' && designId) {
            navigationRef.current?.navigate('SingleDesign', {designId});
          } else if (type === 'chat' && chatId) {
            navigationRef.current?.navigate('ChatRoom', {chatId});
          } else if (type === 'inactivity') {
            navigationRef.current?.navigate('HomeMain');
          }
        }
      });

    return unsubscribe;
  }, [authState]);

  useEffect(() => {
    const unsubscribe = messaging().onMessage(async remoteMessage => {
      console.log('📨 Foreground FCM:', remoteMessage);
      await notifee.displayNotification({
        title: remoteMessage.notification?.title,
        body: remoteMessage.notification?.body,
        data: remoteMessage.data, // 👈 pass this explicitly
        android: {channelId: 'default'},
      });
    });
    return unsubscribe;
  }, []);
  useEffect(() => {
    const unsubscribe = notifee.onForegroundEvent(({type, detail}) => {
      if (type === EventType.PRESS) {
        const data = detail.notification?.data;
        if (!data) return;

        const {type, designId, chatId} = data;

        if (type === 'like' && designId) {
          navigationRef.current?.navigate('SingleDesign', {designId});
        } else if (type === 'chat' && chatId) {
          navigationRef.current?.navigate('ChatRoom', {chatId});
        } else if (type === 'inactivity') {
          navigationRef.current?.navigate('HomeMain');
        }
      }
    });

    return () => unsubscribe();
  }, []);
  if (authState === 'loading') return <Spinner />;

  return (
    <NavigationContainer
      ref={navigationRef}
      onStateChange={handleNavStateChange}>
      <Stack.Navigator screenOptions={{headerShown: false, animation: 'fade'}}>
        {authState === 'unauthenticated' && (
          <>
            <Stack.Screen name="Welcome" component={WelcomeScreen} />
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="SignUp" component={SignUpScreen} />
            <Stack.Screen
              name="ForgotPassword"
              component={ForgotPasswordScreen}
            />
            <Stack.Screen name="WebView" component={WebViewScreen} />
          </>
        )}

        {authState === 'incomplete' && (
          <Stack.Screen name="UserDetails" component={UserDetailsScreen} />
        )}

        {authState === 'authenticated' && (
          <>
            <Stack.Screen name="Main" component={MainTabs} />
            <Stack.Screen name="Instructions" component={InstructionsScreen} />
            <Stack.Screen name="ChatRoom" component={ChatRoom} />
            <Stack.Screen name="ChatList" component={ChatList} />
            <Stack.Screen name="NewChat" component={NewChat} />
            <Stack.Screen name="CreateGroup" component={CreateGroupScreen} />
            <Stack.Screen name="EditGroup" component={EditGroupScreen} />
            <Stack.Screen name="MoodboardScreen" component={MoodboardScreen} />

            <Stack.Screen
              name="UploadPreview"
              component={UploadPreviewScreen}
            />
            <Stack.Screen name="WebView" component={WebViewScreen} />
            <Stack.Screen
              name="DesignPickerScreen"
              component={DesignPickerScreen}
            />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};

const RootApp = () => (
  <GestureHandlerRootView style={{flex: 1}}>
    <I18nextProvider i18n={i18n}>
      <UserProvider>
        <ARProvider>
          <App />
        </ARProvider>
      </UserProvider>
    </I18nextProvider>
  </GestureHandlerRootView>
);

export default RootApp;
