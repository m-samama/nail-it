import React, {useContext, useState} from 'react';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import {createStackNavigator} from '@react-navigation/stack';
import {
  View,
  TouchableOpacity,
  Image,
  StyleSheet,
  Platform,
  Dimensions,
  StatusBar,
} from 'react-native';

// Screens
import HomeScreen from '../screens/HomeScreen';
import SingleDesignScreen from '../screens/SingleDesignScreen';
import ProfileScreen from '../screens/ProfileScreen';
import SavedScreen from '../screens/SavedScreen';
import NotificationScreen from '../screens/NotificationScreen';
import UserProfileScreen from '../screens/UserProfileScreen';
import FollowersListScreen from '../screens/FollowerListScreen';
import UploadPreviewScreen from '../screens/UploadPreviewScreen';
import InstructionsScreen from '../screens/InstructionsScreen';
import CameraScreen from '../screens/CameraScreen';

// Components
import UploadModal from '../components/UploadModal';
import AppIcon from '../components/AppIcon';
import {UserContext} from '../context/UserContext';
import HeaderMessageIcon from '../components/HeaderMessageIcon';

// Icons
import homeIcon from '../assets/icons/home.png';
import profileIcon from '../assets/icons/profile.png';
import savedIcon from '../assets/icons/heart.png';
import plusIcon from '../assets/icons/plusIcon.png';
import notificationIcon from '../assets/icons/notification.png';

import logo from '../assets/icons/logo.png';
import logoTxt from '../assets/icons/logoTxt.png';
import {useSafeAreaInsets} from 'react-native-safe-area-context';

const Tab = createBottomTabNavigator();
const HomeStack = createStackNavigator();
const {height: screenHeight} = Dimensions.get('window');
const ANDROID_HEADER_HEIGHT = Math.min(
  70, // max
  Math.max(40, Math.round(screenHeight * 0.07)), // roughly 6% of screen height
);

const HomeStackNavigator = () => (
  <HomeStack.Navigator screenOptions={{headerShown: false}}>
    <HomeStack.Screen name="HomeMain" component={HomeScreen} />
    <HomeStack.Screen name="SingleDesign" component={SingleDesignScreen} />
    <HomeStack.Screen name="UserProfile" component={UserProfileScreen} />
    <HomeStack.Screen name="FollowersList" component={FollowersListScreen} />
    <HomeStack.Screen name="UploadPreview" component={UploadPreviewScreen} />
    <HomeStack.Screen name="Instructions" component={InstructionsScreen} />
    <HomeStack.Screen name="ARScreen" component={CameraScreen} />
  </HomeStack.Navigator>
);

const TabNavigator = () => {
  const {user} = useContext(UserContext);
  const [modalVisible, setModalVisible] = useState(false);
  const insets = useSafeAreaInsets();

  return (
    <>
      <View style={{flex: 1, backgroundColor: 'transparent'}}>
        <Tab.Navigator
          screenOptions={({route}) => ({
            animation: 'fade',
            tabBarIcon: ({focused}) => {
              let iconSource;

              if (route.name === 'Home') {
                iconSource = homeIcon;
              } else if (route.name === 'MyProfile') {
                iconSource = profileIcon;
              } else if (route.name === 'Saved') {
                iconSource = savedIcon;
              } else if (route.name === 'Notifications') {
                iconSource = notificationIcon;
              }

              const activeColor = focused ? 'black' : '#C85D7C';
              return <AppIcon iconSource={iconSource} color={activeColor} />;
            },

            tabBarStyle: {
              backgroundColor: 'transparent',
              paddingBottom: Platform.OS === 'ios' ? insets.bottom + 8 : 2, // ✅ Extra padding only on iOS
              height: Platform.OS === 'ios' ? 40 + insets.bottom : 54, // ✅ Adjust height accordingly
              position: 'absolute', // ✅ Required to float on top of content
              borderTopWidth: 0, // ✅ Remove default border
              elevation: 0, // ✅ Remove Android shadow
              shadowOpacity: 0,
            },
            tabBarBackground: () => <View style={styles.tabBarBackground} />,
            tabBarShowLabel: false,
            headerStyle: {
              backgroundColor: '#FAD7D5',
              borderBottomLeftRadius: 20,
              borderBottomRightRadius: 20,
              shadowColor: '#FAD7D5',
              shadowOffset: {width: 0, height: 2},
              shadowOpacity: 0.5,
              shadowRadius: 3,
              height:
                Platform.OS === 'android' ? ANDROID_HEADER_HEIGHT : undefined,
            },
            headerTitle: '',
            headerLeft: () => (
              <View style={styles.headerLeftLogoSet}>
                <Image source={logo} style={styles.logo} />
                <Image source={logoTxt} style={styles.logoText} />
              </View>
            ),
            headerRight: () => <HeaderMessageIcon />,
          })}>
          <Tab.Screen name="Home" component={HomeStackNavigator} />
          <Tab.Screen name="Notifications" component={NotificationScreen} />
          <Tab.Screen
            name="Upload"
            component={View}
            options={{
              headerTransparent: true,
              tabBarButton: () => (
                <TouchableOpacity
                  style={styles.uploadButton}
                  onPress={() => setModalVisible(true)}
                  activeOpacity={1}>
                  <AppIcon iconSource={plusIcon} size={42} color={'white'} />
                </TouchableOpacity>
              ),
            }}
          />
          <Tab.Screen name="Saved" component={SavedScreen} />
          <Tab.Screen name="MyProfile" component={ProfileScreen} />
        </Tab.Navigator>
      </View>

      <UploadModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
      />
    </>
  );
};

export default TabNavigator;

const styles = StyleSheet.create({
  headerLeftLogoSet: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 8, // ✅ Minimal safe left padding
    marginLeft: 0, // ✅ Remove any built-in margins
    // paddingTop: 6, // ✅ Top breathing room
    // paddingBottom: 6,
  },
  logo: {
    width: 32,
    height: 26,
    resizeMode: 'contain',
    marginRight: 6,
  },
  logoText: {
    width: 70,
    height: 20,
    resizeMode: 'contain',
  },
  uploadButton: {
    position: 'absolute',
    top: -40,
    left: '50%',
    transform: [{translateX: -35}],
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: '#C85D7C',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 0,
  },
  tabBarBackground: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(255,255,255,0.9)', // ✅ soft white glow
    height: Platform.OS === 'ios' ? 80 : 60,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
});
