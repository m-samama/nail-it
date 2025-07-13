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
import {timeAgo, saveImageToGallery} from '../helpers';
import generalStyles from '../assets/styles/generalStyles';
import Spinner from '../components/Spinner';
import firestore from '@react-native-firebase/firestore';
import {useTranslation} from 'react-i18next';
import {getTextStyle} from '../utils/locale';
import {Dimensions} from 'react-native';
import AdModal from '../components/AdModal';
import editIcon from '../assets/icons/editIcon.png';
import {TextInput} from 'react-native-gesture-handler';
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
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [editTitle, setEditTitle] = useState('');
  const [editTags, setEditTags] = useState('');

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
      let designToUse = currentDesign || initialDesign;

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
          console.log(userId);
          const viewedRef = firestore()
            .collection('users')
            .doc(userId)
            .collection('viewedDesigns')
            .doc(designToUse.id);
          console.log(viewedRef);
          const doc = await viewedRef.get();
          console.log(doc);
          if (!doc.exists()) {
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

  const handleSaveChanges = async () => {
    try {
      const updatedData = {
        title: editTitle,
        tags: editTags.split(',').map(tag => tag.trim()),
      };

      await firestore()
        .collection('designs')
        .doc(currentDesign.id)
        .update(updatedData);

      const latestDesign = await getDesignById(currentDesign.id);
      if (latestDesign) {
        setCurrentDesign(latestDesign);
        setLikesCount(latestDesign.likes);
        setIsLiked(latestDesign.likedBy?.includes(user.id));
      }

      setEditModalVisible(false);
    } catch (err) {
      console.error('Failed to update design:', err);
      Alert.alert('Error', 'Could not update design.');
    }
  };

  const handleDeleteDesign = async () => {
    Alert.alert(
      'Delete Design',
      'Are you sure you want to delete this design?',
      [
        {text: 'Cancel', style: 'cancel'},
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await firestore()
                .collection('designs')
                .doc(currentDesign.id)
                .delete();
              navigation.goBack();
            } catch (err) {
              console.error('Failed to delete design:', err);
              Alert.alert('Error', 'Could not delete design.');
            }
          },
        },
      ],
    );
  };

  const openEditModal = () => {
    setEditTitle(currentDesign?.title || '');
    setEditTags(currentDesign?.tags?.join(', ') || '');
    setEditModalVisible(true);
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
                            bottom: -20,
                            left: 8,
                            right: 'auto',
                            top: 'auto',
                            alignItems: 'flex-start',
                            justifyContent: 'flex-end',
                          }}
                        />
                      )}
                      {currentDesign.creatorId === user.id && (
                        <View style={styles.editIconContainer}>
                          <TouchableOpacity onPress={openEditModal}>
                            <AppIcon
                              iconSource={editIcon}
                              style={styles.imageIcon}
                              color={'white'}
                            />
                          </TouchableOpacity>
                        </View>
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
                        onPress={() =>
                          navigation.navigate('NewChat', {
                            sharedDesign: currentDesign,
                          })
                        }>
                        <AppIcon
                          iconSource={shareIcon}
                          size={20}
                          color={'#040404'}
                        />
                      </TouchableOpacity>
                      <TouchableOpacity
                        onPress={() =>
                          saveImageToGallery(
                            currentDesign.imageUrl,
                            setDownloading,
                          )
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
                <Modal
                  visible={editModalVisible}
                  transparent
                  animationType="fade">
                  <View style={styles.modalBackground}>
                    <View style={[styles.modalContent, {gap: 10}]}>
                      <Text
                        style={[
                          {fontWeight: 'bold', fontSize: 16},
                          getTextStyle(),
                        ]}>
                        Edit Design
                      </Text>
                      <Text style={getTextStyle()}>Title</Text>
                      <TextInput
                        value={editTitle}
                        onChangeText={setEditTitle}
                        style={[styles.input, getTextStyle()]}
                        placeholder="Enter new title"
                      />
                      <Text style={getTextStyle()}>Tags (comma separated)</Text>
                      <TextInput
                        value={editTags}
                        onChangeText={setEditTags}
                        style={[styles.input, getTextStyle()]}
                        placeholder="e.g. abstract, pink, glitter"
                      />
                      <View
                        style={{
                          flexDirection: 'row',
                          justifyContent: 'space-between',
                        }}>
                        <TouchableOpacity
                          onPress={handleSaveChanges}
                          style={[
                            generalStyles.button,
                            {
                              width: '30%',
                              marginEnd: 3,
                              backgroundColor: 'green',
                            },
                          ]}>
                          <Text style={[{color: 'white'}, getTextStyle()]}>
                            Save
                          </Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                          onPress={handleDeleteDesign}
                          style={[
                            generalStyles.button,
                            // generalStyles.buttonMain,
                            {
                              width: '30%',
                              marginEnd: 3,
                              backgroundColor: 'red',
                            },
                          ]}>
                          <Text style={[{color: 'white'}, getTextStyle()]}>
                            Delete
                          </Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                          onPress={() => setEditModalVisible(false)}
                          style={[
                            generalStyles.button,
                            {width: '30%'},
                            generalStyles.buttonMain,
                          ]}>
                          <Text style={[getTextStyle(), {color: 'white'}]}>
                            Cancel
                          </Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  </View>
                </Modal>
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
    // elevation: 10,
  },
  editIconContainer: {
    position: 'absolute',
    top: 0,
    end: 0,
    backgroundColor: '#C85D7C',
    padding: 10,
    borderTopStartRadius: 20,
    borderBottomStartRadius: 20,
    zIndex: 999,
    // elevation: 10,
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
  input: {
    width: '100%',
    borderWidth: 1,
    borderColor: '#ccc',
    padding: 10,
    borderRadius: 8,
    fontSize: 14,
  },
});
