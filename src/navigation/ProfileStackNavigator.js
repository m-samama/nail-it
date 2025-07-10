import React from 'react';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import ProfileScreen from '../screens/ProfileScreen';
import EditProfileScreen from '../screens/EditProfileScreen';
import FollowersListScreen from '../screens/FollowerListScreen';
import SingleDesignScreen from '../screens/SingleDesignScreen';
import UserProfileScreen from '../screens/UserProfileScreen';
import CalendarScreen from '../screens/CalendarScreen';
import SingleMoodboardScreen from '../screens/SingleMoodboardScreen';
import CameraScreen from '../screens/CameraScreen';
import EditMoodboardScreen from '../screens/EditMoodboardScreen';

const Stack = createNativeStackNavigator();

const ProfileStackNavigator = () => {
  return (
    <Stack.Navigator
      screenOptions={{headerShown: false}}
      initialRouteName="Profile">
      <Stack.Screen name="Profile" component={ProfileScreen} />
      <Stack.Screen name="EditProfile" component={EditProfileScreen} />
      <Stack.Screen name="FollowersList" component={FollowersListScreen} />
      <Stack.Screen name="SingleDesign" component={SingleDesignScreen} />
      <Stack.Screen name="UserProfile" component={UserProfileScreen} />
      <Stack.Screen name="Calendar" component={CalendarScreen} />
      <Stack.Screen name="SingleMoodboard" component={SingleMoodboardScreen} />
      <Stack.Screen name="ARScreen" component={CameraScreen} />
      <Stack.Screen name="EditMoodboard" component={EditMoodboardScreen} />
    </Stack.Navigator>
  );
};

export default ProfileStackNavigator;
