import React, {
  useContext,
  useState,
  useCallback,
  useRef,
  useEffect,
} from 'react';
import {
  View,
  TouchableOpacity,
  Platform,
  StyleSheet,
  Image,
  Animated,
} from 'react-native';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import AppIcon from '../components/AppIcon';
import UploadModal from '../components/UploadModal';
import {ARContext} from '../context/ARContext';
import HeaderMessageIcon from '../components/HeaderMessageIcon';
import SearchIcon from '../components/SearchIcon';

// Icons
import homeIcon from '../assets/icons/home.png';
import profileIcon from '../assets/icons/profile.png';
import savedIcon from '../assets/icons/heart.png';
import plusIcon from '../assets/icons/plusIcon.png';
import pauseIcon from '../assets/icons/pause.png';
import playIcon from '../assets/icons/play.png';
import notificationIcon from '../assets/icons/notification.png';
import cameraIcon from '../assets/icons/camera.png';
import logo from '../assets/icons/logo.png';
import logoTxt from '../assets/icons/logotxtblk.png';

// Stack Navigators
import HomeStackNavigator from './HomeStackNavigator';
import SavedStackNavigator from './SavedStackNavigator';
import ProfileStackNavigator from './ProfileStackNavigator';
import NotificationStackNavigator from './NotificationStackNavigator';
import {navigateToARScreen} from './navigationService';

const Tab = createBottomTabNavigator();

const MainTabs = () => {
  const insets = useSafeAreaInsets();
  const [modalVisible, setModalVisible] = useState(false);
  const iconAnim = useRef(new Animated.Value(1)).current;
  const {isOnARScreen, isPaused, requestPause, requestResume} =
    useContext(ARContext);
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const animateIcon = () => {
    Animated.sequence([
      Animated.timing(scaleAnim, {
        toValue: 0.5,
        duration: 80,
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 120,
        useNativeDriver: true,
      }),
    ]).start();
  };
  const headerLeft = useCallback(
    () => (
      <View style={styles.headerLeftLogoSet}>
        <Image source={logo} style={styles.logo} />
        <Image source={logoTxt} style={styles.logoText} />
      </View>
    ),
    [],
  );

  const headerRight = useCallback(
    () => (
      <View style={styles.headerRightIcons}>
        <SearchIcon />
        <HeaderMessageIcon />
        <View style={styles.roundedIconWrapper}>
          <TouchableOpacity onPress={navigateToARScreen}>
            <AppIcon size={24} iconSource={cameraIcon} color={'white'} />
          </TouchableOpacity>
        </View>
      </View>
    ),
    [],
  );

  return (
    <>
      <Tab.Navigator
        screenOptions={({route}) => ({
          headerTitle: '',
          headerStyle: {
            backgroundColor: '#F4EAEA',
            borderBottomLeftRadius: 20,
            borderBottomRightRadius: 20,
            shadowColor: '#F4EAEA',
            shadowOffset: {width: 0, height: 2},
            shadowOpacity: 0.5,
            shadowRadius: 3,
            height: Platform.OS === 'android' ? 60 : undefined,
          },
          headerLeft,
          headerRight,
          tabBarShowLabel: false,
          tabBarStyle: {
            backgroundColor: 'rgba(255,255,255,0.9)',
            paddingBottom: Platform.OS === 'ios' ? insets.bottom + 8 : 2,
            height: Platform.OS === 'ios' ? 20 + insets.bottom : 34,

            position: 'absolute',
            borderTopWidth: 0,
            elevation: 0,
            shadowOpacity: 0,
          },
          tabBarIcon: ({focused}) => {
            const icons = {
              Home: homeIcon,
              Saved: savedIcon,
              Upload: plusIcon,
              Notifications: notificationIcon,
              MyProfile: profileIcon,
            };
            const iconSource = icons[route.name];
            const activeColor = focused ? 'black' : '#C85D7C';
            return <AppIcon iconSource={iconSource} color={activeColor} />;
          },
        })}>
        <Tab.Screen name="Home" component={HomeStackNavigator} />
        <Tab.Screen name="Saved" component={SavedStackNavigator} />
        <Tab.Screen
          name="Upload"
          component={View}
          options={{
            tabBarButton: () => (
              <TouchableOpacity
                style={[styles.uploadButton, isPaused ? styles.resumeIcon : '']}
                onPress={() => {
                  animateIcon();
                  if (isOnARScreen) {
                    isPaused ? requestResume() : requestPause();
                  } else {
                    setModalVisible(true);
                  }
                }}>
                <Animated.View style={{transform: [{scale: scaleAnim}]}}>
                  <AppIcon
                    key={isOnARScreen ? (isPaused ? 'play' : 'pause') : 'plus'}
                    iconSource={
                      isOnARScreen
                        ? isPaused
                          ? playIcon
                          : pauseIcon
                        : plusIcon
                    }
                    size={isOnARScreen ? 32 : 42}
                    color="white"
                    // style={!isOnARScreen ? '' : styles.resumeIcon}
                  />
                </Animated.View>
              </TouchableOpacity>
            ),
          }}
        />
        <Tab.Screen
          name="Notifications"
          component={NotificationStackNavigator}
        />
        <Tab.Screen name="MyProfile" component={ProfileStackNavigator} />
      </Tab.Navigator>

      <UploadModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
      />
    </>
  );
};

const styles = StyleSheet.create({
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
  headerLeftLogoSet: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingStart: 8,
    marginStart: 0,
  },
  headerRightIcons: {
    flexDirection: 'row',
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
  roundedIconWrapper: {
    backgroundColor: '#FF6B9F',
    borderRadius: 32,
    padding: 8,
    shadowColor: '#FF6B9F',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
    marginEnd: 4,
  },
  resumeIcon: {
    paddingStart: 2,
  },
});

export default MainTabs;
