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
} from '../utils/firestore';
import AppIcon from '../components/AppIcon';

// Icons
import schedularIcon from '../assets/icons/schedular.png';
import editIcon from '../assets/icons/editIcon.png';
import paletteIcon from '../assets/icons/palette.png';

const screenWidth = Dimensions.get('window').width;
const padding = 20;
const tabWidth = (screenWidth - padding) / 2;

const ProfileScreen = ({navigation}) => {
  const {user, setUser} = useContext(UserContext);
  const [activeTab, setActiveTab] = useState('Gallery');
  const [galleryDesigns, setGalleryDesigns] = useState([]);
  const [savedDesigns, setSavedDesigns] = useState([]);
  const underlinePosition = useRef(new Animated.Value(15)).current;
  const [followersData, setFollowersData] = useState([]);

  useEffect(() => {
    Animated.timing(underlinePosition, {
      toValue: activeTab === 'Gallery' ? 15 : tabWidth - 85,
      duration: 300,
      useNativeDriver: false,
    }).start();
  });

  useFocusEffect(
    useCallback(() => {
      const fetchData = async () => {
        if (!user) return;
        const userId = user._user.uid;
        const uploadedDesigns = await getUserUploadedDesigns(userId);
        const savedDesignsData = await getSavedDesigns(userId);
        setGalleryDesigns(uploadedDesigns);
        setSavedDesigns(savedDesignsData);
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
    }, [user]),
  );

  return (
    <View style={styles.container}>
      <FlatList
        ListHeaderComponent={
          <View>
            {/* 🔥 Profile Info */}
            <View style={styles.profileHeader}>
              {/* Icons on the left */}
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

              {/* Avatar in center */}
              {user.profileImage ? (
                <Image
                  source={{uri: user.profileImage}}
                  style={styles.avatar}
                />
              ) : (
                <View style={styles.placeholderAvatar} />
              )}

              {/* Name + Bio on right */}
              <View style={styles.nameBioContainer}>
                <Text style={styles.name}>{user.name}</Text>
                <Text style={styles.bio}>{user.bio || 'No bio yet'}</Text>
              </View>
            </View>

            {/* Followers */}
            <View style={styles.followContainer}>
              <Text style={styles.followText}>
                {(user?.nailCrewFollowers ?? []).length} Followers
              </Text>
              <Text style={styles.followText}>
                {(user?.nailCrewFollowing ?? []).length} Following
              </Text>
            </View>

            {/* Followers list */}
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

            {/* Tabs */}
            <View style={styles.navContainer}>
              <TouchableOpacity
                style={[
                  styles.navButton,
                  activeTab === 'Gallery' && styles.activeNav,
                ]}
                onPress={() => setActiveTab('Gallery')}>
                <Text style={styles.navText}>Gallery</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.navButton,
                  activeTab === 'My Designs' && styles.activeNav,
                ]}
                onPress={() => setActiveTab('My Designs')}>
                <Text style={styles.navText}>My Designs</Text>
              </TouchableOpacity>
              <Animated.View
                style={[
                  styles.underline,
                  {
                    width: tabWidth - 40,
                    left: underlinePosition,
                    transform: [{translateX: underlinePosition}],
                  },
                ]}
              />
            </View>
          </View>
        }
        data={activeTab === 'Gallery' ? galleryDesigns : savedDesigns}
        keyExtractor={item => item.id}
        numColumns={3}
        columnWrapperStyle={styles.row}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>
              {activeTab === 'Gallery'
                ? 'No designs uploaded yet.'
                : 'No saved designs yet.'}
            </Text>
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
  profileHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 20,
    paddingHorizontal: 15,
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
  navContainer: {
    flexDirection: 'row',
    width: '100%',
    marginBottom: 20,
    position: 'relative',
  },
  navButton: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 15,
  },
  navText: {
    fontSize: 18,
    fontWeight: '400',
  },
  underline: {
    position: 'absolute',
    bottom: 8,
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
