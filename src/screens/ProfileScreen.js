import React, {
  useContext,
  useState,
  useRef,
  useCallback,
  useEffect,
  useMemo,
  act,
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
  I18nManager,
} from 'react-native';
import {useFocusEffect} from '@react-navigation/native';
import {UserContext} from '../context/UserContext';
import {
  getUserUploadedDesigns,
  getUserGroupChats,
  getUserById,
  getLikedDesigns,
  getViewedDesigns,
  getUserMoodboards,
  getUserMoodboardsList,
} from '../utils/firestore';
import AppIcon from '../components/AppIcon';
import schedularIcon from '../assets/icons/schedular.png';
import editIcon from '../assets/icons/editIcon.png';
import paletteIcon from '../assets/icons/palette.png';
import starIcon from '../assets/icons/star.png';
import galleryAdd from '../assets/icons/galleryAdd2.png';
import {useTranslation} from 'react-i18next';
import {getFlexDirection, getTextStyle} from '../utils/locale';
const screenWidth = Dimensions.get('window').width;
const horizontalPadding = 20;

const ProfileScreen = ({navigation}) => {
  const {user} = useContext(UserContext);

  const {t} = useTranslation();
  if (!user?.id) {
    return (
      <View style={styles.container}>
        <Text style={[styles.emptyText, getTextStyle()]}>Loading...</Text>
      </View>
    );
  }
  const isProfessional = user?.type === 'professional';
  const tabs = useMemo(
    () =>
      isProfessional
        ? [
            t('ProfileScreen.my_art'),
            t('ProfileScreen.my_views'),
            t('ProfileScreen.my_designs'),
            t('ProfileScreen.moodboards'),
          ]
        : [
            t('ProfileScreen.my_views'),
            t('ProfileScreen.my_designs'),
            t('ProfileScreen.moodboards'),
          ],
    [isProfessional],
  );

  const [activeTab, setActiveTab] = useState(tabs[0]);
  const [galleryDesigns, setGalleryDesigns] = useState([]);
  const [likedDesigns, setLikedDesigns] = useState([]);
  const [viewedDesigns, setViewedDesigns] = useState([]);
  const [groupChats, setGroupChats] = useState([]);
  const [followersData, setFollowersData] = useState([]);
  const [myMoodboards, setMyMoodboards] = useState([]);

  const underlinePosition = useRef(new Animated.Value(0)).current;
  const tabWidth = (screenWidth - horizontalPadding * 2) / tabs.length;

  useEffect(() => {
    const preloadGroupChats = async () => {
      if (!user?.id) return;
      const groups = await getUserGroupChats(user.id);
      setGroupChats(groups);
    };
    preloadGroupChats();
  }, [user?.id]);

  const fetchAllData = useCallback(async () => {
    if (!user?.id) return;
    const userId = user.id;

    try {
      const [uploaded, liked, viewed, moodboards] = await Promise.all([
        getUserUploadedDesigns(userId),
        getLikedDesigns(userId),
        getViewedDesigns(userId),
        getUserMoodboardsList(userId),
      ]);

      setGalleryDesigns(uploaded);
      setLikedDesigns(liked);
      setViewedDesigns(viewed);
      setMyMoodboards(moodboards);

      if (user.nailCrewFollowing?.length) {
        const followersDetails = await Promise.all(
          user.nailCrewFollowing.map(id => getUserById(id)),
        );
        setFollowersData(followersDetails.filter(Boolean));
      }
    } catch (err) {
      console.error('Error fetching profile data:', err);
    }
  }, [user?.id, user?.nailCrewFollowing]);

  useFocusEffect(
    useCallback(() => {
      fetchAllData();
    }, [fetchAllData]),
  );

  useEffect(() => {
    Animated.timing(underlinePosition, {
      toValue: tabs.indexOf(activeTab) * tabWidth + horizontalPadding,
      duration: 300,
      useNativeDriver: false,
    }).start();
  }, [activeTab, tabs, tabWidth]);

  const tabData = useMemo(() => {
    if (activeTab === t('ProfileScreen.my_designs')) return galleryDesigns;
    if (activeTab === t('ProfileScreen.my_views')) return viewedDesigns;
    if (activeTab === t('ProfileScreen.moodboards')) return myMoodboards;
    return [];
  }, [activeTab, galleryDesigns, viewedDesigns, t, myMoodboards]);

  return (
    <View style={styles.container}>
      {user?.type && (
        <View style={styles.userTypeContainer}>
          <Text style={[styles.userTypeText, getTextStyle()]}>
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
                <TouchableOpacity
                  onPress={() => {
                    navigation.navigate('MoodboardScreen');
                  }}>
                  <AppIcon iconSource={paletteIcon} color={'black'} size={20} />
                </TouchableOpacity>
                <TouchableOpacity
                  // onPress={() => {
                  //   if (isProfessional) {
                  //     navigation.navigate('Home', {
                  //       screen: 'ProfessionalSchedulerRedirect',
                  //       params: {previousScreen: 'MyProfile'},
                  //     });
                  //   } else {
                  //     navigation.navigate('Home', {
                  //       screen: 'CalendarRedirect',
                  //       params: {previousScreen: 'MyProfile'},
                  //     });
                  //   }
                  // }}
                  onPress={() => {
                    navigation.navigate('Home', {
                      screen: 'CalendarRedirect',
                      params: {previousScreen: 'MyProfile'},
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
                    <AppIcon iconSource={starIcon} size={12} color="#C85D7C" />
                    <Text style={styles.proText}>P</Text>
                  </View>
                )}
              </View>

              <View style={styles.nameBioContainer}>
                <Text style={[styles.name, getTextStyle()]}>{user.name}</Text>
                <Text style={[styles.bio, getTextStyle()]}>
                  {user.bio || t('ProfileScreen.no_bio_yet')}
                </Text>
              </View>
            </View>

            <View style={styles.followContainer}>
              <TouchableOpacity
                onPress={() =>
                  navigation.navigate('Home', {
                    screen: 'FollowersListRedirect',
                    params: {mode: 'followers', previousScreen: 'MyProfile'},
                  })
                }>
                <Text style={[styles.followText, getTextStyle()]}>
                  {(user?.nailCrewFollowers ?? []).length} Followers
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() =>
                  navigation.navigate('Home', {
                    screen: 'FollowersListRedirect',
                    params: {mode: 'following', previousScreen: 'MyProfile'},
                  })
                }>
                <Text style={[styles.followText, getTextStyle()]}>
                  {(user?.nailCrewFollowing ?? []).length} Following
                </Text>
              </TouchableOpacity>
            </View>

            <View style={styles.sectionContainer}>
              <View style={styles.sectionHeader}>
                <Text style={[styles.sectionTitle, getTextStyle()]}>
                  {t('ProfileScreen.my_nail_art_crew')}
                </Text>
                <TouchableOpacity
                  onPress={() =>
                    navigation.navigate('Home', {
                      screen: 'FollowersListRedirect',
                      params: {mode: 'groups', previousScreen: 'MyProfile'},
                    })
                  }>
                  <Text style={[styles.showAll, getTextStyle()]}>
                    {t('ProfileScreen.show_all')}
                  </Text>
                </TouchableOpacity>
              </View>

              <FlatList
                data={groupChats.slice(0, 5)}
                horizontal
                keyExtractor={item => item.id}
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.followersList}
                renderItem={({item}) => (
                  <TouchableOpacity
                    style={styles.followerCard}
                    onPress={() =>
                      navigation.navigate('ChatRoom', {
                        chatId: item.id,
                        chatName: item.groupName,
                      })
                    }>
                    {item.groupImage ? (
                      <Image
                        source={{uri: item.groupImage}}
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
                        getTextStyle(),
                      ]}>
                      {tab}
                    </Text>
                  </TouchableOpacity>
                ))}
                <Animated.View
                  style={[
                    styles.underline,
                    {
                      right: underlinePosition,
                      width: tabWidth,
                    },
                  ]}
                />
              </View>
            </View>
          </View>
        }
        data={
          activeTab === t('ProfileScreen.moodboards')
            ? [{__isPlaceholder: true}, ...tabData]
            : tabData
        }
        keyExtractor={item => item.id}
        numColumns={3}
        columnWrapperStyle={styles.row}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={[styles.emptyText, getTextStyle()]}>
              {t('ProfileScreen.no_content_yet')}
            </Text>
          </View>
        }
        renderItem={({item, index}) => {
          if (activeTab === t('ProfileScreen.moodboards')) {
            if (item.__isPlaceholder) {
              return (
                <TouchableOpacity
                  style={[
                    styles.designCard,
                    styles.cardPlaceholder,
                    index % 3 === 2 && {marginEnd: 0},
                  ]}
                  onPress={() => {
                    navigation.navigate('MoodboardScreen');
                  }}>
                  <AppIcon
                    iconSource={galleryAdd}
                    color={'white'}
                    size={50}
                    style={styles.placeholderIcon}
                  />
                </TouchableOpacity>
              );
            }

            return (
              <TouchableOpacity
                style={[styles.designCard, index % 3 === 2 && {marginEnd: 0}]}
                onPress={() =>
                  navigation.navigate('Home', {
                    screen: 'SingleMoodboard',
                    params: {moodboard: item, previousScreen: 'MyProfile'},
                  })
                }>
                <Image source={{uri: item.imageUrl}} style={styles.image} />
              </TouchableOpacity>
            );
          }

          // Handle other tabs (e.g., my_designs, my_views)
          return (
            <TouchableOpacity
              style={[styles.designCard, index % 3 === 2 && {marginEnd: 0}]}
              onPress={() =>
                navigation.navigate('Home', {
                  screen: 'SingleDesign',
                  params: {design: item, previousScreen: 'MyProfile'},
                })
              }>
              <Image source={{uri: item.imageUrl}} style={styles.image} />
            </TouchableOpacity>
          );
        }}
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
    right: 0,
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
    marginStart: 2,
    color: '#C85D7C',
  },
  iconColumn: {
    justifyContent: 'space-between',
    alignItems: 'center',
    height: 100,
    marginEnd: 10,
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
    ...(I18nManager.isRTL ? {marginStart: 70} : {marginStart: 70}),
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
    flexDirection: getFlexDirection('row'),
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
    flexDirection: getFlexDirection('row'),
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
    marginEnd: 15,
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
    flexDirection: getFlexDirection('row'),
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
    paddingStart: 5,
    paddingEnd: 10,
    paddingBottom: 5,
  },
  designCard: {
    width: '32%',
    aspectRatio: 1,
    marginBottom: 10,
    marginEnd: 10,
  },
  cardPlaceholder: {
    backgroundColor: '#C85D7C',
    justifyContent: 'center',
    alignItems: 'center',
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
  placeholderIcon: {
    justifyContent: 'center',
    alignItems: 'center',
    textAlign: 'center',
  },
});
