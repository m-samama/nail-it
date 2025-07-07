import React, {
  useState,
  useEffect,
  useContext,
  useRef,
  useCallback,
} from 'react';
import {
  View,
  Text,
  StyleSheet,
  ImageBackground,
  TouchableOpacity,
  FlatList,
  Image,
  Modal,
  Alert,
  Share,
  Animated,
  Linking,
} from 'react-native';
import {UserContext} from '../context/UserContext';
import {getDesigns, getDesignById, toggleLikeDesign} from '../utils/firestore';
import AppIcon from '../components/AppIcon';
import cameraIcon from '../assets/icons/camera.png';
import shareIcon from '../assets/icons/shareIcon.png';
import downloadIcon from '../assets/icons/downloadIcon.png';
import heartIcon from '../assets/icons/heart.png';
import filledHeartIcon from '../assets/icons/filledHeart.png';
import Header from '../components/Header';
import {timeAgo, downloadImage} from '../helpers';
import generalStyles from '../assets/styles/generalStyles';
import Spinner from '../components/Spinner';
import firestore from '@react-native-firebase/firestore';
import {useTranslation} from 'react-i18next';
import {getTextStyle} from '../utils/locale';
import {Dimensions} from 'react-native';
import AdModal from '../components/AdModal';
const screenHeight = Dimensions.get('window').height;

const SingleDesignScreen = ({route, navigation}) => {
  const {design: initialDesign, designId} = route.params || {};
  const {user} = useContext(UserContext);
  const [relatedDesigns, setRelatedDesigns] = useState([]);
  const [downloading, setDownloading] = useState(false);
  const [isLiked, setIsLiked] = useState(false);
  const [currentDesign, setCurrentDesign] = useState(initialDesign || null);
  const [likesCount, setLikesCount] = useState(initialDesign?.likes || 0);
  const {t} = useTranslation();
  const lastTap = useRef(null);
  const heartScale = useRef(new Animated.Value(0)).current;
  const heartOpacity = useRef(new Animated.Value(0)).current;
  const heartPosition = useRef(new Animated.Value(0)).current;

  const triggerLikeAnimation = () => {
    heartScale.setValue(0.5);
    heartOpacity.setValue(1);
    heartPosition.setValue(0);

    Animated.parallel([
      Animated.timing(heartScale, {
        toValue: 1.5,
        duration: 300,
        useNativeDriver: true,
      }),
      Animated.timing(heartOpacity, {
        toValue: 0,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.timing(heartPosition, {
        toValue: -50,
        duration: 800,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const handleDoubleTap = () => {
    const now = Date.now();
    if (lastTap.current && now - lastTap.current < 300) {
      toggleLike();
      triggerLikeAnimation();
    }
    lastTap.current = now;
  };

  useEffect(() => {
    const loadDesignIfNeeded = async () => {
      let designToUse = initialDesign;

      if (!designToUse && designId) {
        try {
          const fetched = await getDesignById(designId);
          if (fetched) {
            setCurrentDesign(fetched);
            setLikesCount(fetched.likes);
            designToUse = fetched;
          }
        } catch (err) {
          console.error('Failed to fetch design by ID:', err);
        }
      }

      if (!designToUse) return;

      Image.prefetch(designToUse.imageUrl);

      const saveViewedDesign = async () => {
        try {
          const userId = user.id;
          const viewedRef = firestore()
            .collection('users')
            .doc(userId)
            .collection('viewedDesigns')
            .doc(designToUse.id);
          const doc = await viewedRef.get();
          if (!doc.exists) {
            await viewedRef.set({
              designId: designToUse.id,
              viewedAt: firestore.FieldValue.serverTimestamp(),
            });
          }
        } catch (err) {
          console.error('Error saving viewed design:', err);
        }
      };

      const fetchUpdatedDesign = async () => {
        try {
          const updated = await getDesignById(designToUse.id);
          if (updated) {
            setCurrentDesign(updated);
            setIsLiked(updated.likedBy?.includes(user.id));
            setLikesCount(updated.likes);
          }
        } catch (error) {
          console.error('Error fetching updated design:', error);
        }
      };

      const fetchRelatedDesigns = async () => {
        const all = await getDesigns();
        const filtered = all.filter(
          item => item.id !== designToUse.id && !item.private,
        );
        setRelatedDesigns(filtered.slice(0, 6));
        filtered.slice(0, 6).forEach(d => Image.prefetch(d.imageUrl));
      };

      await fetchUpdatedDesign();
      await fetchRelatedDesigns();
      await saveViewedDesign();
    };

    loadDesignIfNeeded();
  }, [designId, initialDesign]);

  const shareDesign = async design => {
    try {
      const msg = `\n🎨 ${design.title}\n❤️ ${design.likes} Likes\n👤 By ${design.creatorName}, ${design.creatorCountry}\n\nCheck this out on Nail It! 🚀\n${design.imageUrl}`;
      await Share.share({
        message: msg,
        url: design.imageUrl,
        title: design.title,
      });
    } catch (err) {
      console.error('Error sharing:', err);
      Alert.alert('Error', 'Could not share the design.');
    }
  };

  const toggleLike = async () => {
    try {
      await toggleLikeDesign(currentDesign.id, user.id);
      setIsLiked(prev => !prev);
      setLikesCount(prev => (isLiked ? prev - 1 : prev + 1));
    } catch (err) {
      console.error('Error toggling like:', err);
    }
  };

  const renderRelatedItem = useCallback(
    ({item}) => (
      <TouchableOpacity
        key={item.id}
        style={styles.relatedCard}
        onPress={() => navigation.push('SingleDesign', {design: item})}>
        <View>
          <Image
            source={{uri: item.imageUrl, cache: 'force-cache'}}
            style={styles.relatedImage}
          />
          <TouchableOpacity
            style={styles.imageIconContainer}
            onPress={() =>
              navigation.navigate('ARScreen', {
                design: item,
              })
            }>
            <AppIcon iconSource={cameraIcon} size={20} color={'#C85D7C'} />
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    ),
    [navigation],
  );

  return (
    <View style={styles.container}>
      <Header />

      {!currentDesign ? (
        <Spinner />
      ) : (
        <>
          {/* Downloading modal */}
          <Modal transparent animationType="fade" visible={!!downloading}>
            <View style={styles.modalBackground}>
              <View style={styles.modalContent}>
                <Spinner />
                <Text style={[styles.loadingText, getTextStyle()]}>
                  {t('singleDesign.downloading_image')}
                </Text>
              </View>
            </View>
          </Modal>

          <FlatList
            data={relatedDesigns}
            keyExtractor={item => item.id}
            numColumns={2}
            columnWrapperStyle={styles.row}
            showsVerticalScrollIndicator={false}
            nestedScrollEnabled
            contentContainerStyle={{backgroundColor: '#fff'}}
            ListHeaderComponent={
              <View style={styles.content}>
                <View style={styles.designCard}>
                  <TouchableOpacity activeOpacity={1} onPress={handleDoubleTap}>
                    <ImageBackground
                      source={{
                        uri: currentDesign.imageUrl,
                        cache: 'force-cache',
                      }}
                      style={styles.image}>
                      {currentDesign.adUrl && (
                        <AdModal
                          ad={currentDesign}
                          visible={true}
                          overlayStyle={{
                            position: 'absolute',
                            bottom: 0,
                            left: 0,
                            right: 'auto',
                            top: 'auto',
                            alignItems: 'flex-start',
                            justifyContent: 'flex-end',
                          }}
                        />
                      )}
                      <View style={styles.mainIconContainer}>
                        <TouchableOpacity
                          onPress={() =>
                            navigation.navigate('ARScreen', {
                              design: currentDesign,
                            })
                          }>
                          <AppIcon
                            iconSource={cameraIcon}
                            style={styles.imageIcon}
                            color={'white'}
                          />
                        </TouchableOpacity>
                      </View>
                      <Animated.Image
                        source={filledHeartIcon}
                        style={[
                          styles.animatedHeart,
                          {
                            opacity: heartOpacity,
                            transform: [
                              {scale: heartScale},
                              {translateY: heartPosition},
                            ],
                          },
                        ]}
                        resizeMode="contain"
                        tintColor={'red'}
                      />
                    </ImageBackground>
                  </TouchableOpacity>

                  <View style={styles.infoContainer}>
                    <View style={styles.textContainer}>
                      <Text style={[styles.secondaryText, getTextStyle()]}>
                        {likesCount} likes
                      </Text>
                      <Text style={[styles.title, getTextStyle()]}>
                        {currentDesign.title}
                      </Text>
                      {currentDesign.creatorId !== 'admin' ? (
                        <TouchableOpacity
                          onPress={() =>
                            navigation.navigate(
                              currentDesign.creatorId === user.id
                                ? 'MyProfile'
                                : 'UserProfile',
                              {userId: currentDesign.creatorId},
                            )
                          }>
                          <Text style={[styles.creatorText, getTextStyle()]}>
                            {currentDesign.creatorName},{' '}
                            {currentDesign.creatorCountry}
                          </Text>
                        </TouchableOpacity>
                      ) : (
                        <Text style={[styles.creatorText, getTextStyle()]}>
                          {currentDesign.creatorName},{' '}
                          {currentDesign.creatorCountry}
                        </Text>
                      )}
                      <Text style={[styles.secondaryText, getTextStyle()]}>
                        {timeAgo(currentDesign.createdAt)}
                      </Text>
                    </View>

                    <View style={styles.iconContainer}>
                      <TouchableOpacity
                        onPress={() => shareDesign(currentDesign)}>
                        <AppIcon
                          iconSource={shareIcon}
                          size={20}
                          color={'#040404'}
                        />
                      </TouchableOpacity>
                      <TouchableOpacity
                        onPress={() =>
                          downloadImage(currentDesign.imageUrl, setDownloading)
                        }>
                        <AppIcon
                          iconSource={downloadIcon}
                          size={20}
                          color={'#040404'}
                        />
                      </TouchableOpacity>
                      <TouchableOpacity onPress={toggleLike}>
                        <AppIcon
                          iconSource={isLiked ? filledHeartIcon : heartIcon}
                          size={20}
                          color={isLiked ? 'red' : '#040404'}
                        />
                      </TouchableOpacity>
                    </View>
                  </View>
                </View>

                <TouchableOpacity
                  style={[
                    generalStyles.button,
                    generalStyles.buttonMain,
                    generalStyles.smallerButton,
                  ]}
                  onPress={() =>
                    navigation.navigate('ARScreen', {
                      design: currentDesign,
                    })
                  }>
                  <Text style={[generalStyles.buttonText, getTextStyle()]}>
                    {t('singleDesign.try_it_on')}
                  </Text>
                </TouchableOpacity>

                <Text style={[styles.sectionTitle, getTextStyle()]}>
                  {t('singleDesign.you_might_also_like')}
                </Text>
              </View>
            }
            renderItem={renderRelatedItem}
          />
        </>
      )}
    </View>
  );
};

export default SingleDesignScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  content: {
    flex: 1,
    width: '100%',
  },
  designCard: {
    flex: 1,
    marginBottom: 20,
    width: '100%',
  },
  image: {
    width: '100%',
    resizeMode: 'cover',
    height: screenHeight * 0.5,
  },
  infoContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
    paddingHorizontal: 10,
    marginTop: 20,
  },
  imageIconContainer: {
    position: 'absolute',
    bottom: 12,
    end: 8,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'white',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.3,
    shadowRadius: 7,
    elevation: 5,
  },
  mainIconContainer: {
    position: 'absolute',
    bottom: 20,
    end: 0,
    backgroundColor: '#C85D7C',
    padding: 10,
    borderTopStartRadius: 20,
    borderBottomStartRadius: 20,
    zIndex: 999,
    elevation: 10,
  },
  animatedHeart: {
    position: 'absolute',
    top: '40%',
    start: '40%',
    width: 40,
    height: 40,
    zIndex: 10,
  },
  iconContainer: {
    flex: 0.3,
    flexDirection: 'row',
    alignSelf: 'flex-start',
    justifyContent: 'space-evenly',
  },
  textContainer: {
    flex: 0.5,
  },
  secondaryText: {fontWeight: '200', fontSize: 14, marginVertical: 2},
  creatorText: {fontWeight: '300', fontSize: 14, marginVertical: 2},
  title: {fontSize: 18, fontWeight: '300'},
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginTop: 20,
    marginBottom: 10,
    marginStart: 15,
  },
  row: {
    justifyContent: 'space-between',
    paddingHorizontal: 10,
  },
  relatedCard: {
    width: '48%',
    aspectRatio: 1,
    marginBottom: 10,
    backgroundColor: '#fff',
    borderRadius: 10,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 5,
    shadowOffset: {width: 0, height: 4},
    elevation: 8,
  },
  relatedImage: {
    width: '100%',
    height: '100%',
    borderRadius: 10,
  },
  loadingText: {
    fontSize: 14,
    color: 'gray',
    textAlign: 'center',
    marginTop: 10,
  },
  modalBackground: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: 'white',
    padding: 30,
    borderRadius: 10,
    alignItems: 'center',
    width: '80%',
  },
});
