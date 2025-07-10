import React from 'react';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import NotificationScreen from '../screens/NotificationScreen';
import SingleDesignScreen from '../screens/SingleDesignScreen';
import FollowersListScreen from '../screens/FollowerListScreen';
import UserProfileScreen from '../screens/UserProfileScreen';
import SingleMoodboardScreen from '../screens/SingleMoodboardScreen';
import CameraScreen from '../screens/CameraScreen';
import EditMoodboardScreen from '../screens/EditMoodboardScreen';

const Stack = createNativeStackNavigator();

const NotificationStackNavigator = () => {
  return (
    <Stack.Navigator
      screenOptions={{headerShown: false}}
      initialRouteName="Notifications">
      <Stack.Screen name="Notifications" component={NotificationScreen} />
      <Stack.Screen name="SingleDesign" component={SingleDesignScreen} />
      <Stack.Screen name="FollowersList" component={FollowersListScreen} />
      <Stack.Screen name="UserProfile" component={UserProfileScreen} />
      <Stack.Screen name="SingleMoodboard" component={SingleMoodboardScreen} />
      <Stack.Screen name="ARScreen" component={CameraScreen} />
      <Stack.Screen name="EditMoodboard" component={EditMoodboardScreen} />
    </Stack.Navigator>
  );
};

export default NotificationStackNavigator;
