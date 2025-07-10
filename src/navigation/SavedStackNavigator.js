import React from 'react';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import SavedScreen from '../screens/SavedScreen';
import SingleDesignScreen from '../screens/SingleDesignScreen';
import UserProfileScreen from '../screens/UserProfileScreen';
import FollowersListScreen from '../screens/FollowerListScreen';
import SingleMoodboardScreen from '../screens/SingleMoodboardScreen';
import CameraScreen from '../screens/CameraScreen';
import EditMoodboardScreen from '../screens/EditMoodboardScreen';

const Stack = createNativeStackNavigator();

const SavedStackNavigator = () => {
  return (
    <Stack.Navigator
      screenOptions={{headerShown: false}}
      initialRouteName="Saved">
      <Stack.Screen name="Saved" component={SavedScreen} />
      <Stack.Screen name="SingleDesign" component={SingleDesignScreen} />
      <Stack.Screen name="UserProfile" component={UserProfileScreen} />
      <Stack.Screen name="FollowersList" component={FollowersListScreen} />
      <Stack.Screen name="SingleMoodboard" component={SingleMoodboardScreen} />
      <Stack.Screen name="ARScreen" component={CameraScreen} />
      <Stack.Screen name="EditMoodboard" component={EditMoodboardScreen} />
    </Stack.Navigator>
  );
};

export default SavedStackNavigator;
