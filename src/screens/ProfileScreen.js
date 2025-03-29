import React, {
  useContext,
  useState,
  useRef,
  useCallback,
  useEffect,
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
  getUserUploadedDesigns,
  getSavedDesigns,
  getUserById,
  getLikedDesigns,
} from '../utils/firestore';
import AppIcon from '../components/AppIcon';

// Icons
import schedularIcon from '../assets/icons/schedular.png';
import editIcon from '../assets/icons/editIcon.png';
import paletteIcon from '../assets/icons/palette.png';
import starIcon from '../assets/icons/star.png';

const screenWidth = Dimensions.get('window').width;
const horizontalPadding = 20;

const ProfileScreen = ({navigation}) => {
  const {user, setUser} = useContext(UserContext);
  const isProfessional = user?.type === 'professional';
  const tabs = isProfessional
    ? ['My Art', 'My Views', 'Favorites', 'My Designs']
    : ['My Views', 'Favorites', 'My Designs'];

  const [activeTab, setActiveTab] = useState(tabs[0]);
  const [galleryDesigns, setGalleryDesigns] = useState([]);
  const [likedDesigns, setLikedDesigns] = useState([]);
  const underlinePosition = useRef(new Animated.Value(0)).current;
  const tabWidth = (screenWidth - horizontalPadding * 2) / tabs.length;
  const [followersData, setFollowersData] = useState([]);

  useEffect(() => {
    Animated.timing(underlinePosition, {
      toValue: tabs.indexOf(activeTab) * tabWidth + horizontalPadding,
      duration: 300,
      useNativeDriver: false,
      isInteraction: true,
    }).start();
  }, [activeTab]);

  useFocusEffect(
    useCallback(() => {
      const fetchData = async () => {
        if (!user) return;
        const userId = user._user.uid;
        const uploadedDesigns = await getUserUploadedDesigns(userId);
        const likedDesignsData = await getLikedDesigns(userId);
        setGalleryDesigns(uploadedDesigns);
        setLikedDesigns(likedDesignsData);
      };

      const refreshLoggedInUser = async () => {
        try {
          const updated = await getUserById(user._user.uid);
          if (updated) {
            setUser(prev => ({...prev, ...updated}));
          }
        } catch (err) {
          console.error('Failed to refresh user:', err);
        }
      };

      const fetchFollowers = async () => {
        if (!user.nailCrewFollowers || user.nailCrewFollowers.length === 0)
          return;
        try {
          const followersDetails = await Promise.all(
            user.nailCrewFollowers.map(async followerId => {
              const followerData = await getUserById(followerId);
              return {id: followerId, ...followerData};
            }),
          );
          setFollowersData(followersDetails);
        } catch (error) {
          console.error('Error fetching followers:', error);
        }
      };

      fetchData();
      refreshLoggedInUser();
      fetchFollowers();
    }, [user?._user?.uid]),
  );

  const getTabData = () => {
    if (activeTab === 'Favorites') return likedDesigns;
    if (activeTab === 'My Designs') return galleryDesigns;
    return [];
  };

  return (
    <View style={styles.container}>
      {user?.type && (
        <View style={styles.userTypeContainer}>
          <Text style={styles.userTypeText}>
            {isProfessional ? 'Professional Account' : 'Personal Account'}
          </Text>
        </View>
      )}
      <FlatList
        ListHeaderComponent={
          <View>
            <View style={styles.profileHeader}>
              <View style={styles.iconColumn}>
                <TouchableOpacity
                  onPress={() => navigation.navigate('EditProfile')}>
                  <AppIcon iconSource={editIcon} color={'black'} size={20} />
                </TouchableOpacity>
                <TouchableOpacity onPress={() => {}}>
                  <AppIcon iconSource={paletteIcon} color={'black'} size={20} />
                </TouchableOpacity>
                <TouchableOpacity onPress={() => {}}>
                  <AppIcon
                    iconSource={schedularIcon}
                    color={'black'}
                    size={20}
                  />
                </TouchableOpacity>
              </View>

              <View style={styles.avatarWrapper}>
                {user.profileImage ? (
                  <Image
                    source={{uri: user.profileImage}}
                    style={styles.avatar}
                  />
                ) : (
                  <View style={styles.placeholderAvatar} />
                )}
                {isProfessional && (
                  <View style={styles.proBadge}>
                    <AppIcon
                      iconSource={starIcon}
                      size={12}
                      tintColor="#FFD700"
                    />
                    <Text style={styles.proText}>P</Text>
                  </View>
                )}
              </View>

              <View style={styles.nameBioContainer}>
                <Text style={styles.name}>{user.name}</Text>
                <Text style={styles.bio}>{user.bio || 'No bio yet'}</Text>
              </View>
            </View>

            <View style={styles.followContainer}>
              <Text style={styles.followText}>
                {(user?.nailCrewFollowers ?? []).length} Followers
              </Text>
              <Text style={styles.followText}>
                {(user?.nailCrewFollowing ?? []).length} Following
              </Text>
            </View>

            <View style={styles.sectionContainer}>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>My Nail Art Crew</Text>
                <TouchableOpacity
                  onPress={() =>
                    navigation.navigate('Home', {
                      screen: 'FollowersList',
                      params: {followers: user.nailCrewFollowers},
                    })
                  }>
                  <Text style={styles.showAll}>Show All</Text>
                </TouchableOpacity>
              </View>

              <FlatList
                data={followersData.slice(0, 5)}
                horizontal
                keyExtractor={item => item.id}
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.followersList}
                renderItem={({item}) => (
                  <TouchableOpacity
                    style={styles.followerCard}
                    onPress={() =>
                      navigation.navigate('Home', {
                        screen: 'UserProfile',
                        params: {userId: item.id},
                      })
                    }>
                    {item.profileImage ? (
                      <Image
                        source={{uri: item.profileImage}}
                        style={styles.followerAvatar}
                      />
                    ) : (
                      <View style={styles.followerAvatar} />
                    )}
                  </TouchableOpacity>
                )}
              />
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
                      ]}>
                      {tab}
                    </Text>
                  </TouchableOpacity>
                ))}
                <Animated.View
                  style={[
                    styles.underline,
                    {left: underlinePosition, width: tabWidth},
                  ]}
                />
              </View>
            </View>
          </View>
        }
        data={getTabData()}
        keyExtractor={item => item.id}
        numColumns={3}
        columnWrapperStyle={styles.row}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No content yet.</Text>
          </View>
        }
        renderItem={({item, index}) => (
          <TouchableOpacity
            style={[styles.designCard, index % 3 === 2 && {marginRight: 0}]}
            onPress={() =>
              navigation.navigate('Home', {
                screen: 'SingleDesign',
                params: {
                  design: item,
                  previousScreen: 'Profile',
                },
              })
            }>
            <Image source={{uri: item.imageUrl}} style={styles.image} />
          </TouchableOpacity>
        )}
      />
    </View>
  );
};

export default ProfileScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  userTypeContainer: {
    alignItems: 'center',
    marginTop: 10,
  },
  userTypeText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#C85D7C',
  },
  profileHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 20,
    paddingHorizontal: 15,
  },
  avatarWrapper: {
    position: 'relative',
  },
  proBadge: {
    position: 'absolute',
    bottom: 0,
    right: -10,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    borderRadius: 12,
    paddingHorizontal: 4,
    paddingVertical: 2,
    elevation: 4,
  },
  proText: {
    fontSize: 10,
    fontWeight: 'bold',
    marginLeft: 2,
    color: '#000',
  },
  iconColumn: {
    justifyContent: 'space-between',
    alignItems: 'center',
    height: 100,
    marginRight: 10,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#ddd',
  },
  placeholderAvatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#ccc',
  },
  nameBioContainer: {
    flex: 1,
    marginLeft: 15,
  },
  name: {
    fontSize: 22,
    fontWeight: 'bold',
  },
  bio: {
    fontSize: 14,
    color: 'gray',
    marginTop: 5,
  },
  followContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: 10,
  },
  followText: {
    marginHorizontal: 15,
    fontSize: 14,
    fontWeight: 'bold',
  },
  sectionContainer: {
    marginTop: 20,
    paddingHorizontal: 15,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  showAll: {
    fontSize: 14,
    color: '#C85D7C',
    textDecorationLine: 'underline',
  },
  followersList: {
    marginTop: 10,
  },
  followerCard: {
    alignItems: 'center',
    marginRight: 15,
  },
  followerAvatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#ddd',
  },
  tabsWrapper: {
    marginTop: 30,
    marginBottom: 20,
  },
  navContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'flex-end',
    position: 'relative',
    paddingBottom: 10,
    paddingHorizontal: horizontalPadding,
  },
  navButton: {
    alignItems: 'center',
  },
  navText: {
    fontSize: 15,
    fontWeight: '500',
  },
  activeNav: {
    color: '#C85D7C',
  },
  underline: {
    position: 'absolute',
    bottom: 0,
    height: 1,
    backgroundColor: '#000',
    borderRadius: 5,
  },
  row: {
    justifyContent: 'flex-start',
    paddingHorizontal: 10,
  },
  designCard: {
    width: '32%',
    aspectRatio: 1,
    marginBottom: 10,
    marginRight: 10,
  },
  image: {
    width: '100%',
    height: '100%',
    borderRadius: 10,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 50,
  },
  emptyText: {
    fontSize: 18,
    color: 'gray',
  },
});
