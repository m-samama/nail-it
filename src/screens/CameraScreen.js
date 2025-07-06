import React, {
  useEffect,
  useState,
  useCallback,
  useContext,
  useRef,
} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Platform,
  Dimensions,
  Pressable,
  Image,
  FlatList,
  PermissionsAndroid,
  ActivityIndicator,
} from 'react-native';
import {Camera, useCameraDevices} from 'react-native-vision-camera';
import {useFrameProcessor} from 'react-native-vision-camera';
import {runOnJS} from 'react-native-reanimated';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {getDesignFilters, getFiltersByType} from '../utils/firestore';
import {useTranslation} from 'react-i18next';
import {getTextStyle} from '../utils/locale';
import AdModal from '../components/AdModal';
import {ARContext} from '../context/ARContext';
import {useFocusEffect} from '@react-navigation/native';
import UploadModal from '../components/UploadFrameModal'; // It is the uploadFrameModal though named otherwise
import {useRoute, useNavigation} from '@react-navigation/native';
const screenHeight = Dimensions.get('window').height;
const BASE_MENU_HEIGHT = Math.min(180, Math.max(100, screenHeight * 0.22));
const EXPANDED_MENU_HEIGHT = BASE_MENU_HEIGHT + 130;

const CameraScreen = () => {
  const route = useRoute();
  const {designImage} = route.params || {};
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const {
    isPaused,
    setIsPaused,
    setIsOnARScreen,
    pauseCallbackRef,
    resumeCallbackRef,
  } = useContext(ARContext);
  const cameraRef = useRef(null);
  const [hasPermission, setHasPermission] = useState(false);
  const [selectedDevice, setSelectedDevice] = useState(null);
  const [activeTab, setActiveTab] = useState(null);
  const devices = useCameraDevices();
  const [filters, setFilters] = useState([]);
  const [adModalVisible, setAdModalVisible] = useState(false);
  const [uploadModalVisible, setUploadModalVisible] = useState(false);
  const [currentAd, setCurrentAd] = useState(null);
  const {t} = useTranslation();
  const [injectedDesign, setInjectedDesign] = useState(null);
  const [selectedFilterId, setSelectedFilterId] = useState(null);

  // const [brands, setBrands] = useState([
  //   {id: '1', name: 'OPI'},
  //   {id: '2', name: 'Essie'},
  //   {id: '3', name: 'Sally Hansen'},
  //   {id: '4', name: 'Chanel'},
  //   {id: '5', name: 'Dior'},
  // ]);
  // const [activeBrand, setActiveBrand] = useState(null);
  const [frozenFrameUri, setFrozenFrameUri] = useState(null);
  const [canCapture, setCanCapture] = useState(false);
  const [cameraReady, setCameraReady] = useState(false);

  const handlePause = async () => {
    if (!cameraRef.current) return;

    try {
      console.log('⏸️ Pausing... taking native photo...');
      const photo = await cameraRef.current.takePhoto({
        flash: 'off',
      });

      const uri =
        Platform.OS === 'android' ? 'file://' + photo.path : photo.path;

      setIsPaused(true);
      setFrozenFrameUri(null); // clear it first
      Image.prefetch(uri)
        .then(() => {
          setFrozenFrameUri(uri);
          console.log('✅ Prefetched image set');
        })
        .catch(err => {
          console.warn('⚠️ Prefetch failed', err);
          setFrozenFrameUri(uri); // fallback
        });
    } catch (err) {
      console.error('❌ Error freezing frame:', err);
    }
  };

  const handleResume = () => {
    console.log('▶️ Resuming camera...');
    setCameraReady(false);
    setIsPaused(false);
    const waitUntilCameraReady = () => {
      if (cameraReady) {
        console.log('🎥 Camera live, hiding frozen frame');
        setFrozenFrameUri(null); // Hide freeze only after camera shows image
        setUploadModalVisible(false);
      } else {
        setTimeout(waitUntilCameraReady, 50); // check every 50ms
      }
    };

    waitUntilCameraReady();
  };

  useEffect(() => {
    if (!isPaused) {
      // Wait for next paint to be sure camera has drawn
      const timer = setTimeout(() => setCanCapture(true), 300);
      return () => clearTimeout(timer);
    }
  }, [isPaused]);
  useFocusEffect(
    useCallback(() => {
      setIsOnARScreen(true);
      return () => setIsOnARScreen(false); // reset when leaving ARScreen
    }, []),
  );

  useEffect(() => {
    const requestPermission = async () => {
      let granted = false;

      if (Platform.OS === 'android') {
        const result = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.CAMERA,
          {
            title: 'Camera Permission',
            message: 'This app needs camera access to function properly.',
            buttonPositive: 'OK',
            buttonNegative: 'Cancel',
          },
        );
        granted = result === PermissionsAndroid.RESULTS.GRANTED;
      } else {
        const status = await Camera.requestCameraPermission();
        granted = status === 'granted';
      }

      setHasPermission(granted);
    };

    requestPermission();
  }, []);
  useEffect(() => {
    if (route.params?.design) {
      const design = {
        ...route.params.design,
        originalId: route.params.design.id,
        id: 'live-preview',
      };
      setInjectedDesign(design);
      setSelectedFilterId(route.params.design.id);

      if (design.adUrl && design.adImage) {
        setCurrentAd(design);
        setAdModalVisible(true);
      }

      navigation.setParams({design: null}); // clear after use
    }
  }, [route.params?.design]);

  useEffect(() => {
    if (injectedDesign) {
      toggleTab('inspiration');
      // Clear the param from route so it doesn't trigger again
      navigation.setParams({designImage: null});
    }
  }, [injectedDesign]);

  useEffect(() => {
    if (hasPermission !== true) return; // Don't run until explicitly granted
    if (devices[0]) {
      console.log('✅ Camera device ready:', devices[0].name);
      setSelectedDevice(devices[0]);
    } else {
      // console.error('❌ No back camera found.');
    }
  }, [hasPermission, devices]);

  useEffect(() => {
    pauseCallbackRef.current = handlePause;
    resumeCallbackRef.current = handleResume;

    return () => {
      pauseCallbackRef.current = null;
      resumeCallbackRef.current = null;
    };
  }, []);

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
    async tab => {
      if (activeTab === tab) {
        setActiveTab(null);
        setFilters([]);
        setSelectedFilterId(null); // ✅ Only clear when closing
      } else {
        setActiveTab(tab);
        let data = [];

        if (tab === 'inspiration') {
          data = await getDesignFilters();

          if (injectedDesign) {
            const alreadyExists = data.some(
              d => d.id === injectedDesign.originalId,
            );

            if (!alreadyExists) {
              data.unshift(injectedDesign);
            } else {
              setInjectedDesign(null); // ✅ Clear it to avoid reinjection next time
            }
          }
        } else {
          data = await getFiltersByType(tab);
        }

        data.forEach(item => {
          if (item.imageUrl) {
            Image.prefetch(item.imageUrl);
          }
        });

        setFilters(data);
      }
    },
    [activeTab, injectedDesign],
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
    // const renderBrands = () => (
    //   <>
    //     <FlatList
    //       data={brands}
    //       horizontal
    //       keyExtractor={brand => brand.id}
    //       showsHorizontalScrollIndicator={false}
    //       contentContainerStyle={styles.brandsWrapper}
    //       renderItem={({item}) => (
    //         <TouchableOpacity
    //           style={[
    //             styles.brandPill,
    //             activeBrand === item && styles.activeBrandPill,
    //           ]}
    //           onPress={() => {
    //             setActiveBrand(item);
    //           }}>
    //           <Text
    //             style={[
    //               styles.brandText,
    //               activeBrand === item && styles.activeBrandText,
    //             ]}>
    //             {item.name}
    //           </Text>
    //         </TouchableOpacity>
    //       )}
    //     />
    //   </>
    // );

    return (
      <>
        {activeTab === 'color'}
        <FlatList
          data={filters}
          keyExtractor={item => item.id}
          numColumns={5}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.flatListWrapper}
          renderItem={({item}) => (
            <TouchableOpacity
              style={styles.filterItem}
              onPress={() => {
                if (item.adUrl && item.adImage) {
                  setCurrentAd(item);
                  setAdModalVisible(true);
                  setSelectedFilterId(item.id);
                } else {
                  setInjectedDesign(null); // Remove injected once user taps anything else
                  setSelectedFilterId(item.id); // 💡 Mark this one as selected
                  setCurrentAd(null);
                  setAdModalVisible(false);
                }
              }}>
              <Image
                source={{uri: item.imageUrl, cache: 'force-cache'}}
                style={[
                  styles.filterImage,
                  activeTab === 'inspiration' && styles.designImage,
                  (selectedFilterId === item.id ||
                    selectedFilterId === item.originalId) &&
                    styles.selectedFilterImage, // ✅ NEW
                ]}
              />

              {/* <Text
                style={[styles.filterLabel, getTextStyle()]}
                numberOfLines={2}
                ellipsizeMode="tail">
                {activeTab === 'color' && item.name}
              </Text> */}
            </TouchableOpacity>
          )}
        />
      </>
    );
  };

  if (!hasPermission || !selectedDevice) {
    return (
      <View style={styles.loadingContainer}>
        <Text
          style={[styles.loadingText, getTextStyle()]}
          numberOfLines={2}
          ellipsizeMode="tail">
          {t('CameraScreen.loading_camera')}
        </Text>
      </View>
    );
  }

  return (
    <View style={{flex: 1}}>
      <UploadModal
        visible={uploadModalVisible}
        onClose={() => setUploadModalVisible(false)}
        imageUri={frozenFrameUri}
      />
      <Pressable
        style={StyleSheet.absoluteFill}
        onPress={() => {
          if (activeTab) setActiveTab(null);
        }}>
        {isPaused && frozenFrameUri ? (
          <>
            {!frozenFrameUri ? (
              <View
                style={[
                  StyleSheet.absoluteFill,
                  {
                    backgroundColor: 'black',
                    justifyContent: 'center',
                    alignItems: 'center',
                  },
                ]}>
                <ActivityIndicator color="white" size="large" />
              </View>
            ) : (
              <Image
                source={{uri: frozenFrameUri}}
                style={[StyleSheet.absoluteFill, {backgroundColor: 'black'}]}
                resizeMode="cover"
                onLoad={() => console.log('✅ Image loaded')}
                onError={e =>
                  console.error('🧨 Image load failed', e.nativeEvent)
                }
              />
            )}
            <TouchableOpacity
              onPress={() => setUploadModalVisible(true)}
              style={[
                styles.uploadButton,
                {
                  bottom:
                    (activeTab ? EXPANDED_MENU_HEIGHT : BASE_MENU_HEIGHT) + 30,
                },
              ]}>
              <Image
                source={require('../assets/icons/plusIcon.png')}
                style={styles.uploadIcon}
              />
            </TouchableOpacity>
          </>
        ) : (
          <>
            <Camera
              ref={cameraRef}
              style={StyleSheet.absoluteFill}
              device={selectedDevice}
              isActive={!isPaused}
              photo={true}
              onInitialized={() => {
                console.log('🎥 Camera initialized');
                setCameraReady(true);

                // Only now hide the frozen image
                setTimeout(() => {
                  setFrozenFrameUri(null);
                  setUploadModalVisible(false);
                }, 50); // slight delay to make sure camera feed is shown
              }}
              onError={e => {
                console.error('🚨 Camera init error', e);
              }}
            />
            {!cameraReady && (
              <View style={styles.loadingOverlay}>
                <ActivityIndicator color="white" size="large" />
              </View>
            )}
          </>
          // </ViewShot>
        )}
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
            paddingBottom: Math.max(insets.bottom + 60, 90),
          },
        ]}>
        <TouchableOpacity
          style={styles.menuButtonLeft}
          onPress={() => toggleTab('inspiration')}>
          <Text style={[styles.menuText, getTextStyle()]}>
            {t('CameraScreen.inspiration')}
          </Text>
          {activeTab === 'inspiration' && <View style={styles.underline} />}
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.menuButtonCenter}
          onPress={() => toggleTab('color')}>
          <Text style={[styles.menuText, getTextStyle()]}>
            {t('CameraScreen.color')}
          </Text>
          {activeTab === 'color' && <View style={styles.underline} />}
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.menuButtonRight}
          onPress={() => toggleTab('element')}>
          <Text style={[styles.menuText, getTextStyle()]}>
            {t('CameraScreen.element')}
          </Text>
          {activeTab === 'element' && <View style={styles.underline} />}
        </TouchableOpacity>

        {activeTab && (
          <View style={styles.menuContent}>{renderTabContent()}</View>
        )}
      </View>
      {adModalVisible && currentAd && (
        <AdModal
          visible={adModalVisible}
          ad={currentAd}
          onClose={() => setAdModalVisible(false)}
          overlayStyle={{
            bottom: (activeTab ? EXPANDED_MENU_HEIGHT : BASE_MENU_HEIGHT) + 10,
            left: 0,
            right: 'auto', // avoids centering
            top: 'auto',
            alignItems: 'flex-start',
            justifyContent: 'flex-end',
            position: 'absolute',
          }}
        />
      )}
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
    flexDirection: 'row',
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
    paddingBottom: 30, // base padding, extended by inline style
  },

  menuButtonLeft: {
    position: 'absolute',
    start: 20,
    top: 15,
    alignItems: 'center',
  },
  menuButtonCenter: {
    position: 'absolute',
    top: 15,
    alignSelf: 'center',
    alignItems: 'center',
  },
  menuButtonRight: {
    position: 'absolute',
    end: 20,
    top: 15,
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
    marginTop: 30,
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
    justifyContent: 'center',
    flexDirection: 'column',
    width: 60,
    marginHorizontal: 5,
    marginBottom: 5,
  },
  filterLabel: {
    color: 'white',
    fontSize: 12,
    textAlign: 'center',
    marginTop: 4,
    maxWidth: 60,
    lineHeight: 11,
    height: 35,
    // flexWrap: 'hidden',
  },

  filterImage: {
    width: 60,
    height: 60,
    borderRadius: 32,
    borderWidth: 2,
    borderColor: '#fff',
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 6},
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 12, // Android
  },
  designImage: {width: 65, height: 80, borderRadius: 0, borderWidth: 0},
  flatListWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10,
  },
  modalOverlay: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'transparent', // remove dim background
    justifyContent: 'center',
    alignItems: 'flex-start',
    paddingTop: 80,
    paddingRight: 10,
    zIndex: 999,
  },
  modalContent: {
    width: 180,
    height: 140,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowOffset: {width: 0, height: 4},
    shadowRadius: 6,
    elevation: 10,
  },
  modalImage: {
    width: '100%',
    height: 120,
    borderRadius: 8,
    marginBottom: 12,
  },

  modalButton: {
    backgroundColor: '#616681',
    paddingVertical: 6,
    paddingHorizontal: 16,
    borderRadius: 6,
    marginTop: 4,
  },

  modalButtonText: {
    color: 'white',
    fontSize: 12,
    fontWeight: 'bold',
  },

  modalLink: {
    marginTop: 8,
  },

  modalLinkText: {
    color: '#007bff',
    fontSize: 12,
    fontWeight: '600',
  },
  brandsWrapper: {},
  brandPill: {
    paddingHorizontal: 12,
    borderRadius: 20,
    marginRight: 8,
    backgroundColor: 'white',
    textAlign: 'center',
    height: '100%',
  },
  brandText: {
    color: 'black',
    fontSize: 13,
    paddingBottom: 5,
  },
  activeBrandPill: {
    backgroundColor: '#C85D7C',
  },
  activeBrandText: {
    color: 'white',
  },
  uploadButton: {
    position: 'absolute',

    right: 20,
    backgroundColor: '#C85D7C',
    padding: 12,
    borderRadius: 30,
    zIndex: 1000,
    elevation: 12,
  },

  uploadIcon: {
    width: 24,
    height: 24,
    tintColor: 'white',
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'black',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
  },
  selectedFilterImage: {
    borderColor: '#C85D7C',
    borderWidth: 3,
  },
});
