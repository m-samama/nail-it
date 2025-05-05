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
import {GoogleSignin} from '@react-native-google-signin/google-signin';
import ChatRoom from './src/screens/ChatRoom';
import ChatList from './src/screens/ChatList';
import NewChat from './src/screens/NewChat';
import CreateGroupScreen from './src/screens/CreateGroupScreen';
import EditGroupScreen from './src/screens/EditGroupScreen';
import MoodboardScreen from './src/screens/MoodboardScreen';
import SingleDesignScreen from './src/screens/SingleDesignScreen';
import {GestureHandlerRootView} from 'react-native-gesture-handler';
import {SafeAreaProvider} from 'react-native-safe-area-context';
import InstructionsScreen from './src/screens/InstructionsScreen';
const Stack = createNativeStackNavigator();

const App = () => {
  const [isLoading, setIsLoading] = useState(true);
  const {user, setUser} = useContext(UserContext);

  useEffect(() => {
    // Listen to authentication state changes
    const unsubscribe = checkUserAuth(setUser, setIsLoading);
    return () => unsubscribe();
  }, [setUser]);
  // Show a loading spinner until auth state is checked
  if (isLoading) {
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

// Wrap `App` inside `UserProvider` to provide global user state
const RootApp = () => (
  <GestureHandlerRootView style={{flex: 1}}>
    <SafeAreaProvider>
      <UserProvider>
        <App />
      </UserProvider>
    </SafeAreaProvider>
  </GestureHandlerRootView>
);

export default RootApp;
