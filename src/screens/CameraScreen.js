import React, {useEffect, useState, useCallback} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Platform,
  Dimensions,
  Pressable,
  Image,
  ScrollView,
} from 'react-native';
import {Camera, useCameraDevices} from 'react-native-vision-camera';
import {useFrameProcessor} from 'react-native-vision-camera';
import {runOnJS} from 'react-native-reanimated';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {getFiltersByType} from '../utils/firestore';
import {useTranslation} from 'react-i18next';
import {getFlexDirection, getTextStyle} from '../utils/locale';
const screenHeight = Dimensions.get('window').height;
const BASE_MENU_HEIGHT = Math.min(180, Math.max(100, screenHeight * 0.22));
const EXPANDED_MENU_HEIGHT = BASE_MENU_HEIGHT + 120;

const CameraScreen = () => {
  const insets = useSafeAreaInsets();
  const [hasPermission, setHasPermission] = useState(false);
  const [selectedDevice, setSelectedDevice] = useState(null);
  const [activeTab, setActiveTab] = useState(null);
  const devices = useCameraDevices();
  const [filters, setFilters] = useState([]);
  const {t} = useTranslation();
  const frameProcessor = useFrameProcessor(frame => {
    'worklet';
    const hands = detectHands(frame);
    runOnJS(setHands)(hands);
  }, []);

  useEffect(() => {
    const requestPermission = async () => {
      const status = await Camera.requestCameraPermission();
      setHasPermission(status === 'authorized' || status === 'granted');
    };
    requestPermission();
  }, []);

  useEffect(() => {
    if (devices && devices.length > 0 && !selectedDevice) {
      setSelectedDevice(devices[0]);
    }
  }, [devices]);

  const switchToWide = () => {
    if (Platform.OS === 'ios' && devices[5]) {
      setSelectedDevice(devices[5]);
    }
  };

  const switchToNormal = () => {
    if (devices[0]) {
      setSelectedDevice(devices[0]);
    }
  };

  const toggleTab = useCallback(
    async (tab, event) => {
      event.stopPropagation();
      if (activeTab === tab) {
        setActiveTab(null);
        setFilters([]);
      } else {
        setActiveTab(tab);
        const fetchedFilters = await getFiltersByType(tab);

        // Prefetch images for performance
        fetchedFilters.forEach(filter => {
          if (filter.imageURL) {
            Image.prefetch(filter.imageURL);
          }
        });

        setFilters(fetchedFilters);
      }
    },
    [activeTab],
  );

  const renderTabContent = () => {
    if (filters.length === 0) {
      return (
        <Text style={[styles.menuContentText, getTextStyle()]}>
          {t('CameraScreen.no_active_tabs', {
            type: t(`types.${activeTab.toLowerCase()}`),
          })}
        </Text>
      );
    }

    return (
      <View style={styles.horizontalWrapper}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {filters.map(filter => (
            <TouchableOpacity key={filter.id} style={styles.filterItem}>
              <Image
                source={{uri: filter.imageURL, cache: 'force-cache'}}
                style={styles.filterImage}
              />
              {activeTab !== 'print' && (
                <Text style={[styles.filterLabel, getTextStyle()]}>
                  {filter.name}
                </Text>
              )}
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>
    );
  };

  if (!hasPermission || !selectedDevice) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={[styles.loadingText, getTextStyle()]}>
          {t('CameraScreen.loading_camera')}
        </Text>
      </View>
    );
  }

  return (
    <View style={{flex: 1}}>
      <Pressable
        style={StyleSheet.absoluteFill}
        onPress={() => {
          if (activeTab) setActiveTab(null);
        }}>
        <Camera
          style={StyleSheet.absoluteFill}
          device={selectedDevice}
          isActive={true}
        />
      </Pressable>

      {Platform.OS === 'ios' && devices[5] && (
        <View style={styles.zoomControls}>
          <TouchableOpacity onPress={switchToWide} style={styles.zoomButton}>
            <Text style={styles.zoomText}>0.5X</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={switchToNormal} style={styles.zoomButton}>
            <Text style={styles.zoomText}>1X</Text>
          </TouchableOpacity>
        </View>
      )}

      <View
        style={[
          styles.bottomMenu,
          {
            height: activeTab ? EXPANDED_MENU_HEIGHT : BASE_MENU_HEIGHT,
            paddingBottom: insets.bottom > 0 ? insets.bottom + 10 : 30,
          },
        ]}>
        <TouchableOpacity
          style={styles.menuButtonLeft}
          onPress={e => toggleTab('shape', e)}>
          <Text style={[styles.menuText, getTextStyle()]}>
            {t('CameraScreen.shape')}
          </Text>
          {activeTab === 'shape' && <View style={styles.underline} />}
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.menuButtonCenter}
          onPress={e => toggleTab('color', e)}>
          <Text style={[styles.menuText, getTextStyle()]}>
            {t('CameraScreen.color')}
          </Text>
          {activeTab === 'color' && <View style={styles.underline} />}
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.menuButtonRight}
          onPress={e => toggleTab('print', e)}>
          <Text style={[styles.menuText, getTextStyle()]}>
            {t('CameraScreen.print')}
          </Text>
          {activeTab === 'print' && <View style={styles.underline} />}
        </TouchableOpacity>

        {activeTab && (
          <View style={styles.menuContent}>{renderTabContent()}</View>
        )}
      </View>
    </View>
  );
};

export default CameraScreen;

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'black',
  },
  loadingText: {
    color: 'white',
    fontSize: 18,
  },
  zoomControls: {
    position: 'absolute',
    top: 0,
    width: '100%',
    flexDirection: getFlexDirection('row'),
    justifyContent: 'center',
    gap: 15,
  },
  zoomButton: {
    backgroundColor: '#616681',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    marginHorizontal: 6,
  },
  zoomText: {
    color: 'white',
    fontSize: 14,
  },
  bottomMenu: {
    position: 'absolute',
    bottom: 0,
    width: '100%',
    backgroundColor: '#616681',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    alignItems: 'center',
    paddingTop: 16,
  },
  menuButtonLeft: {
    position: 'absolute',
    start: 20,
    top: 20,
    alignItems: 'center',
  },
  menuButtonCenter: {
    position: 'absolute',
    top: 20,
    alignSelf: 'center',
    alignItems: 'center',
  },
  menuButtonRight: {
    position: 'absolute',
    end: 20,
    top: 20,
    alignItems: 'center',
  },
  menuText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '200',
    textAlign: 'center',
  },
  underline: {
    height: 2,
    backgroundColor: 'white',
    width: '100%',
    marginTop: 4,
  },
  menuContent: {
    marginTop: 60,
    justifyContent: 'center',
    alignItems: 'center',
  },
  menuContentText: {
    color: 'red',
    fontSize: 14,
    marginTop: 50,
    textAlign: 'center',
  },
  horizontalWrapper: {
    width: '100%',
    alignItems: 'center',
    marginTop: 20,
  },
  filterItem: {
    alignItems: 'center',
    marginHorizontal: 10,
  },
  filterImage: {
    width: 60,
    height: 60,
    borderRadius: 8,
  },
  filterLabel: {
    color: 'white',
    fontSize: 12,
    marginTop: 4,
  },
});
