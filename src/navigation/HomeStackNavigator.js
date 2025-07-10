import React from 'react';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import HomeScreen from '../screens/HomeScreen';
import SingleDesignScreen from '../screens/SingleDesignScreen';
import UserProfileScreen from '../screens/UserProfileScreen';
import FollowersListScreen from '../screens/FollowerListScreen';
import UploadPreviewScreen from '../screens/UploadPreviewScreen';
import CameraScreen from '../screens/CameraScreen';
import CalendarScreen from '../screens/CalendarScreen';
import SingleMoodboardScreen from '../screens/SingleMoodboardScreen';
import EditMoodboardScreen from '../screens/EditMoodboardScreen';
// import ProfessionalSchedulerHubScreen from '../screens/ProfessionalSchedulerHubScreen';
// import ProfessionalScheduleSetupScreen from '../screens/ProfessionalScheduleSetupScreen';
// import DailyScheduleEditorScreen from '../screens/DailyScheduleEditorScreen';
// import AppointmentRequestScreen from '../screens/AppointmentRequestScreen';

const Stack = createNativeStackNavigator();

const HomeStackNavigator = () => {
  return (
    <Stack.Navigator
      screenOptions={{headerShown: false}}
      initialRouteName="HomeMain">
      <Stack.Screen name="HomeMain" component={HomeScreen} />
      <Stack.Screen name="SingleDesign" component={SingleDesignScreen} />
      <Stack.Screen name="UserProfile" component={UserProfileScreen} />
      <Stack.Screen name="FollowersList" component={FollowersListScreen} />
      <Stack.Screen name="UploadPreview" component={UploadPreviewScreen} />
      <Stack.Screen name="ARScreen" component={CameraScreen} />
      <Stack.Screen name="Calendar" component={CalendarScreen} />
      <Stack.Screen name="SingleMoodboard" component={SingleMoodboardScreen} />
      <Stack.Screen name="EditMoodboard" component={EditMoodboardScreen} />
      {/* <Stack.Screen
        name="ProfessionalSchedulerHub"
        component={ProfessionalSchedulerHubScreen}
      />
      <Stack.Screen
        name="ProfessionalScheduleSetup"
        component={ProfessionalScheduleSetupScreen}
      />
      <Stack.Screen
        name="DailyScheduleEditor"
        component={DailyScheduleEditorScreen}
      />
      <Stack.Screen
        name="AppointmentRequest"
        component={AppointmentRequestScreen}
      /> */}
    </Stack.Navigator>
  );
};

export default HomeStackNavigator;
