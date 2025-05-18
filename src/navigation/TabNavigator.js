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
} from 'react-native';
import {I18nManager} from 'react-native';

// Screens
import HomeScreen from '../screens/HomeScreen';
import SingleDesignScreen from '../screens/SingleDesignScreen';
import ProfileScreen from '../screens/ProfileScreen';
import SavedScreen from '../screens/SavedScreen';
import NotificationScreen from '../screens/NotificationScreen';
import UserProfileScreen from '../screens/UserProfileScreen';
import FollowersListScreen from '../screens/FollowerListScreen';
import UploadPreviewScreen from '../screens/UploadPreviewScreen';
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
import cameraIcon from '../assets/icons/camera.png';

import logo from '../assets/icons/logo.png';
import logoTxt from '../assets/icons/logotxtblk.png';
import {useSafeAreaInsets} from 'react-native-safe-area-context';

import SingleDesignRedirect from './SingleDesignRedirect';
import FollowersListRedirect from './FollowersListRedirect';
import CalendarScreen from '../screens/CalendarScreen';
import CalendarRedirect from './CalendarRedirect';
import ProfessionalSchedulerHubScreen from '../screens/ProfessionalSchedulerHubScreen';
import ProfessionalScheduleSetupScreen from '../screens/ProfessionalScheduleSetupScreen';
import DailyScheduleEditorScreen from '../screens/DailyScheduleEditorScreen';
import AppointmentsScreen from '../screens/AppointmentsScreen';
import ProfessionalSchedulerRedirect from './ProfessionalSchedulerRedirect';
import AppointmentRequestScreen from '../screens/AppointmentRequestScreen';
import SingleMoodboardScreen from '../screens/SingleMoodboardScreen';
import SearchIcon from '../components/SearchIcon';
import {getFlexDirection} from '../utils/locale';
import {useNavigation} from '@react-navigation/native';

const Tab = createBottomTabNavigator();
const HomeStack = createStackNavigator();
const {height: screenHeight} = Dimensions.get('window');
const ANDROID_HEADER_HEIGHT = Math.min(
  70, // max
  Math.max(40, Math.round(screenHeight * 0.07)), // roughly 6% of screen height
);

const HomeStackNavigator = () => (
  <HomeStack.Navigator
    screenOptions={({route}) => ({
      headerShown: false,
      gestureEnabled: route.name !== 'HomeMain', // ✅ only block gesture on HomeMain
    })}
    initialRouteName="HomeMain">
    <HomeStack.Screen name="HomeMain" component={HomeScreen} />
    <HomeStack.Screen
      name="SingleDesignRedirect"
      component={SingleDesignRedirect}
    />
    <HomeStack.Screen
      name="FollowersListRedirect"
      component={FollowersListRedirect}
      options={{headerShown: false}}
    />
    <HomeStack.Screen
      name="CalendarRedirect"
      component={CalendarRedirect}
      options={{headerShown: false}}
    />
    <HomeStack.Screen
      name="ProfessionalSchedulerRedirect"
      component={ProfessionalSchedulerRedirect}
    />
    <HomeStack.Screen name="SingleDesign" component={SingleDesignScreen} />
    <HomeStack.Screen name="UserProfile" component={UserProfileScreen} />
    <HomeStack.Screen name="FollowersList" component={FollowersListScreen} />
    <HomeStack.Screen name="UploadPreview" component={UploadPreviewScreen} />
    <HomeStack.Screen name="ARScreen" component={CameraScreen} />
    <HomeStack.Screen name="Calendar" component={CalendarScreen} />
    <HomeStack.Screen
      name="SingleMoodboard"
      component={SingleMoodboardScreen}
    />
    <HomeStack.Screen
      name="ProfessionalSchedulerHub"
      component={ProfessionalSchedulerHubScreen}
    />
    <HomeStack.Screen
      name="ProfessionalScheduleSetup"
      component={ProfessionalScheduleSetupScreen}
    />
    <HomeStack.Screen
      name="DailyScheduleEditor"
      component={DailyScheduleEditorScreen}
    />
    <HomeStack.Screen name="Appointments" component={AppointmentsScreen} />
    <HomeStack.Screen
      name="AppointmentRequest"
      component={AppointmentRequestScreen}
    />
  </HomeStack.Navigator>
);

const TabNavigator = () => {
  const {user} = useContext(UserContext);
  const [modalVisible, setModalVisible] = useState(false);
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const RtlIos = I18nManager.isRTL && Platform.OS === 'ios';
  return (
    <>
      <View style={{flex: 1, backgroundColor: 'transparent'}}>
        <Tab.Navigator
          initialRouteName="Home"
          screenOptions={({route, navigation}) => {
            const isRTL = I18nManager.isRTL;
            const isIOS = Platform.OS === 'ios';
            const shouldFlipHeaderSides = isIOS && isRTL;

            const headerLeft = shouldFlipHeaderSides
              ? () => (
                  <View style={styles.headerRightIcons}>
                    <SearchIcon />
                    <HeaderMessageIcon />
                    <View style={styles.roundedIconWrapper}>
                      <TouchableOpacity
                        onPress={() =>
                          navigation.navigate('Home', {
                            screen: 'ARScreen',
                          })
                        }>
                        <AppIcon
                          size={24}
                          iconSource={cameraIcon}
                          color={'white'}
                        />
                      </TouchableOpacity>
                    </View>
                  </View>
                )
              : () => (
                  <View style={styles.headerLeftLogoSet}>
                    <Image source={logo} style={styles.logo} />
                    <Image source={logoTxt} style={styles.logoText} />
                  </View>
                );

            const headerRight = shouldFlipHeaderSides
              ? () => (
                  <View style={styles.headerLeftLogoSet}>
                    <Image source={logo} style={styles.logo} />
                    <Image source={logoTxt} style={styles.logoText} />
                  </View>
                )
              : () => (
                  <View style={styles.headerRightIcons}>
                    <SearchIcon />
                    <HeaderMessageIcon />
                    <View style={styles.roundedIconWrapper}>
                      <TouchableOpacity
                        onPress={() =>
                          navigation.navigate('Home', {
                            screen: 'ARScreen',
                          })
                        }>
                        <AppIcon
                          size={24}
                          iconSource={cameraIcon}
                          color={'white'}
                        />
                      </TouchableOpacity>
                    </View>
                  </View>
                );

            return {
              tabBarButton: props => {
                const isHome = route.name === 'Home';
                return (
                  <TouchableOpacity
                    {...props}
                    onPress={() => {
                      if (isHome) {
                        const state = navigation.getState();
                        const homeTab = state.routes.find(
                          r => r.name === 'Home',
                        );
                        const isHomeFocused =
                          state.index ===
                          state.routes.findIndex(r => r.name === 'Home');
                        const homeStack = homeTab?.state?.routes || [];
                        const isNotAtHomeMain =
                          homeStack[homeStack.length - 1]?.name !== 'HomeMain';

                        if (isHomeFocused) {
                          navigation.reset({
                            index: 0,
                            routes: [
                              {
                                name: 'Home',
                                state: {routes: [{name: 'HomeMain'}]},
                              },
                            ],
                          });
                        } else {
                          navigation.navigate('Home');
                        }
                      } else {
                        props.onPress?.();
                      }
                    }}
                  />
                );
              },
              tabBarIcon: ({focused}) => {
                let iconSource;
                if (route.name === 'Home') iconSource = homeIcon;
                else if (route.name === 'MyProfile') iconSource = profileIcon;
                else if (route.name === 'Saved') iconSource = savedIcon;
                else if (route.name === 'Notifications')
                  iconSource = notificationIcon;

                const activeColor = focused ? 'black' : '#C85D7C';
                return (
                  <View
                    style={{
                      flexDirection:
                        Platform.OS === 'ios' && I18nManager.isRTL
                          ? 'row'
                          : 'row-reverse',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}>
                    <AppIcon iconSource={iconSource} color={activeColor} />
                  </View>
                );
              },
              tabBarStyle: {
                backgroundColor: 'transparent',
                paddingBottom: Platform.OS === 'ios' ? insets.bottom + 8 : 2,
                height: Platform.OS === 'ios' ? 40 + insets.bottom : 54,
                position: 'absolute',
                borderTopWidth: 0,
                elevation: 0,
                shadowOpacity: 0,
              },
              tabBarBackground: () => <View style={styles.tabBarBackground} />,
              tabBarShowLabel: false,
              headerStyle: {
                backgroundColor: '#F4EAEA',
                borderBottomLeftRadius: 20,
                borderBottomRightRadius: 20,
                shadowColor: '#F4EAEA',
                shadowOffset: {width: 0, height: 2},
                shadowOpacity: 0.5,
                shadowRadius: 3,
                height:
                  Platform.OS === 'android' ? ANDROID_HEADER_HEIGHT : undefined,
              },
              headerTitle: '',
              headerLeft,
              headerRight,
            };
          }}>
          {!RtlIos ? (
            <>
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
                      <AppIcon
                        iconSource={plusIcon}
                        size={42}
                        color={'white'}
                      />
                    </TouchableOpacity>
                  ),
                }}
              />
              <Tab.Screen name="Saved" component={SavedScreen} />
              <Tab.Screen name="MyProfile" component={ProfileScreen} />
            </>
          ) : (
            <>
              <Tab.Screen name="MyProfile" component={ProfileScreen} />
              <Tab.Screen name="Saved" component={SavedScreen} />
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
                      <AppIcon
                        iconSource={plusIcon}
                        size={42}
                        color={'white'}
                      />
                    </TouchableOpacity>
                  ),
                }}
              />
              <Tab.Screen name="Notifications" component={NotificationScreen} />
              <Tab.Screen name="Home" component={HomeStackNavigator} />
            </>
          )}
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
    flexDirection:
      I18nManager.isRTL && Platform.OS === 'ios' ? 'row-reverse' : 'row',
    alignItems: 'center',
    paddingStart: 8, // ✅ Minimal safe left padding
    marginStart: 0, // ✅ Remove any built-in margins
    // paddingTop: 6, // ✅ Top breathing room
    // paddingBottom: 6,
  },
  headerRightIcons: {
    flexDirection:
      I18nManager.isRTL && Platform.OS === 'ios' ? 'row-reverse' : 'row',
    alignItems: 'center',
    marginStart: 10,
    gap: 10,
  },
  logo: {
    width: 34,
    height: 28,
    resizeMode: 'contain',
  },
  logoText: {
    width: 85,
    height: 26,
    paddingTop: 5,
    tintColor: '#616681',
  },
  uploadButton: {
    position: 'absolute',
    top: -40,
    [I18nManager.isRTL && Platform.OS === 'android' ? 'right' : 'left']: '50%',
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
    start: 0,
    end: 0,
    backgroundColor: 'rgba(255,255,255,0.9)', // ✅ soft white glow
    height: Platform.OS === 'ios' ? 80 : 60,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  roundedIconWrapper: {
    backgroundColor: '#FF6B9F',
    borderRadius: 32,
    padding: 10,
    shadowColor: '#FF6B9F',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4, // Android
    marginEnd: 4,
  },
});
