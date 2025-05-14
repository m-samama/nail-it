import React, {
  useContext,
  useState,
  useRef,
  useCallback,
  useEffect,
  useMemo,
} from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  FlatList,
  Animated,
  Dimensions,
} from 'react-native';
import {useFocusEffect} from '@react-navigation/native';
import {UserContext} from '../context/UserContext';
import {
  getUserById,
  getUserUploadedDesigns,
  getSavedDesigns,
  getLikedDesigns,
  followUser,
  unfollowUser,
  getViewedDesigns,
} from '../utils/firestore';
import Header from '../components/Header';
import AppIcon from '../components/AppIcon';
import schedularIcon from '../assets/icons/schedular.png';
import starIcon from '../assets/icons/star.png';
import {useTranslation} from 'react-i18next';
import {getFlexDirection, getTextStyle} from '../utils/locale';
const screenWidth = Dimensions.get('window').width;
const horizontalPadding = 20;

const UserProfileScreen = ({route, navigation}) => {
  const {userId} = route.params;
  const {user: loggedInUser} = useContext(UserContext);
  const currentUserId = loggedInUser.id || loggedInUser.user?.id;
  const {t} = useTranslation();
  const [profileUser, setProfileUser] = useState(null);
  const [galleryDesigns, setGalleryDesigns] = useState([]);
  const [likedDesigns, setLikedDesigns] = useState([]);
  const [savedDesigns, setSavedDesigns] = useState([]);
  const [viewedDesigns, setViewedDesigns] = useState([]);
  const [activeTab, setActiveTab] = useState('My Designs');
  const [isFollowing, setIsFollowing] = useState(false);

  const underlinePosition = useRef(new Animated.Value(0)).current;
  const tabs = useMemo(
    () => ['My Art', 'My Views', 'Favorites', 'My Designs'],
    [],
  );
  const tabWidth = (screenWidth - horizontalPadding * 2) / tabs.length;

  useEffect(() => {
    Animated.timing(underlinePosition, {
      toValue: tabs.indexOf(activeTab) * tabWidth + horizontalPadding,
      duration: 300,
      useNativeDriver: false,
    }).start();
  }, [activeTab, tabWidth, tabs, underlinePosition]);

  useFocusEffect(
    useCallback(() => {
      const fetchUserProfile = async () => {
        if (!userId) return;
        const userData = await getUserById(userId);
        const [uploaded, liked, saved, viewed] = await Promise.all([
          getUserUploadedDesigns(userId),
          getLikedDesigns(userId),
          getSavedDesigns(userId),
          getViewedDesigns(userId),
        ]);

        setProfileUser(userData);
        setGalleryDesigns(uploaded);
        setLikedDesigns(liked);
        setSavedDesigns(saved);
        setViewedDesigns(viewed);
        setIsFollowing(userData.nailCrewFollowers?.includes(currentUserId));
      };

      fetchUserProfile();
    }, [userId, currentUserId]),
  );

  const handleFollowToggle = async () => {
    if (!profileUser || currentUserId === userId) return;
    if (isFollowing) {
      await unfollowUser(currentUserId, userId);
    } else {
      await followUser(currentUserId, userId);
    }
    const userData = await getUserById(userId);
    setIsFollowing(userData.nailCrewFollowers?.includes(currentUserId));
  };

  const tabData = useMemo(() => {
    switch (activeTab) {
      case t('UserProfile.favorites'):
        return likedDesigns;
      case t('UserProfile.my_designs'):
        return galleryDesigns;
      case t('UserProfile.my_views'):
        return viewedDesigns;
      default:
        return [];
    }
  }, [activeTab, likedDesigns, galleryDesigns, viewedDesigns, t]);

  if (!profileUser) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={getTextStyle()}>{t('UserProfile.loading_profile')}</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Header
        previousScreen="UserProfile"
        isFollowing={isFollowing}
        onFollowToggle={handleFollowToggle}
      />

      <FlatList
        ListHeaderComponent={
          <View>
            <View style={styles.profileHeader}>
              <View style={styles.iconColumn}>
                <TouchableOpacity
                  onPress={() => {
                    navigation.navigate('Home', {
                      screen: 'AppointmentRequest',
                      params: {
                        previousScreen: 'UserProfile',
                        proId: userId,
                      },
                    });
                  }}>
                  <AppIcon
                    iconSource={schedularIcon}
                    color={'black'}
                    size={20}
                  />
                </TouchableOpacity>
              </View>

              <View style={styles.avatarWrapper}>
                {profileUser.profileImage ? (
                  <Image
                    source={{uri: profileUser.profileImage}}
                    style={styles.avatar}
                  />
                ) : (
                  <View style={styles.placeholderAvatar} />
                )}
                {profileUser.type === 'professional' && (
                  <View style={styles.proBadge}>
                    <AppIcon iconSource={starIcon} size={12} color="#C85D7C" />
                    <Text style={styles.proText}>P</Text>
                  </View>
                )}
              </View>

              <View style={styles.nameBioContainer}>
                <Text style={[styles.name, getTextStyle()]}>
                  {profileUser.name}
                </Text>
                <Text style={[styles.bio, getTextStyle()]}>
                  {profileUser.bio || t('UserProfile.no_bio_yet')}
                </Text>
              </View>
            </View>

            <View style={styles.followContainer}>
              <TouchableOpacity
                onPress={() =>
                  navigation.navigate('Home', {
                    screen: 'FollowersList',
                    params: {mode: 'followers', targetUserId: profileUser.id},
                  })
                }>
                <Text style={[styles.followText, getTextStyle()]}>
                  {profileUser.nailCrewFollowers?.length || 0} Followers
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() =>
                  navigation.navigate('Home', {
                    screen: 'FollowersList',
                    params: {mode: 'following', targetUserId: profileUser.id},
                  })
                }>
                <Text style={[styles.followText, getTextStyle()]}>
                  {profileUser.nailCrewFollowing?.length || 0} Following
                </Text>
              </TouchableOpacity>
            </View>

            <View style={styles.tabsWrapper}>
              <View style={styles.navContainer}>
                {tabs.map((tab, index) => (
                  <TouchableOpacity
                    key={tab}
                    style={[styles.navButton, {width: tabWidth}]}
                    onPress={() => setActiveTab(tab)}>
                    <Text
                      style={[
                        styles.navText,
                        activeTab === tab && styles.activeNav,
                        getTextStyle(),
                      ]}>
                      {tab}
                    </Text>
                  </TouchableOpacity>
                ))}
                <Animated.View
                  style={[
                    styles.underline,
                    {start: underlinePosition, width: tabWidth},
                  ]}
                />
              </View>
            </View>
          </View>
        }
        data={tabData}
        keyExtractor={item => item.id}
        numColumns={3}
        columnWrapperStyle={styles.row}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={[styles.emptyText, getTextStyle()]}>
              {t('UserProfile.no_content_yet')}
            </Text>
          </View>
        }
        renderItem={({item, index}) => (
          <TouchableOpacity
            style={[styles.designCard, index % 3 === 2 && {marginEnd: 0}]}
            onPress={() =>
              navigation.navigate('SingleDesign', {
                design: item,
                previousScreen: 'UserProfile',
              })
            }>
            <Image source={{uri: item.imageUrl}} style={styles.image} />
          </TouchableOpacity>
        )}
      />
    </View>
  );
};

export default UserProfileScreen;

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: '#fff'},
  loadingContainer: {flex: 1, justifyContent: 'center', alignItems: 'center'},
  profileHeader: {
    flexDirection: getFlexDirection('row'),
    alignItems: 'center',
    marginVertical: 20,
    paddingHorizontal: 15,
  },
  iconColumn: {
    justifyContent: 'space-between',
    alignItems: 'center',
    height: 100,
    marginEnd: 10,
  },
  avatarWrapper: {position: 'relative'},
  proBadge: {
    position: 'absolute',
    bottom: 0,
    end: -10,
    flexDirection: getFlexDirection('row'),
    alignItems: 'center',
    backgroundColor: 'white',
    borderRadius: 12,
    paddingHorizontal: 4,
    paddingVertical: 2,
    elevation: 4,
  },
  proText: {fontSize: 10, fontWeight: 'bold', marginStart: 2, color: '#C85D7C'},
  avatar: {width: 100, height: 100, borderRadius: 50, backgroundColor: '#ddd'},
  placeholderAvatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#ccc',
  },
  nameBioContainer: {flex: 1, marginStart: 15},
  name: {fontSize: 22, fontWeight: 'bold'},
  bio: {fontSize: 14, color: 'gray', marginTop: 5},
  followContainer: {
    flexDirection: getFlexDirection('row'),
    justifyContent: 'center',
    marginBottom: 10,
  },
  followText: {marginHorizontal: 15, fontSize: 14, fontWeight: 'bold'},
  tabsWrapper: {marginTop: 30, marginBottom: 20},
  navContainer: {
    flexDirection: getFlexDirection('row'),
    justifyContent: 'center',
    alignItems: 'flex-end',
    position: 'relative',
    paddingBottom: 10,
    paddingHorizontal: horizontalPadding,
  },
  navButton: {alignItems: 'center'},
  navText: {fontSize: 15, fontWeight: '500'},
  activeNav: {color: '#C85D7C'},
  underline: {
    position: 'absolute',
    bottom: 0,
    height: 1,
    backgroundColor: '#000',
    borderRadius: 5,
  },
  row: {justifyContent: 'flex-start', paddingHorizontal: 5, paddingBottom: 5},
  designCard: {width: '32%', aspectRatio: 1, marginBottom: 10, marginEnd: 10},
  image: {width: '100%', height: '100%', borderRadius: 10},
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 50,
  },
  emptyText: {fontSize: 18, color: 'gray'},
});
