import React, {
  useState,
  useEffect,
  useContext,
  useRef,
  useCallback,
  useMemo,
} from 'react';
import {
  View,
  TouchableOpacity,
  Text,
  FlatList,
  StyleSheet,
  Image,
  Animated,
  Dimensions,
  RefreshControl,
  Platform,
  InteractionManager,
  BackHandler,
  Linking,
} from 'react-native';
import {useFocusEffect, useNavigation} from '@react-navigation/native';
import {useTranslation} from 'react-i18next';
import {UserContext} from '../context/UserContext';
import {getDesigns, getAllMoodboards} from '../utils/firestore';
import Header from '../components/Header';
import AppIcon from '../components/AppIcon';
import Spinner from '../components/Spinner';
import SearchBar from '../components/SearchBar';
import cameraIcon from '../assets/icons/camera.png';
import heartIcon from '../assets/icons/heart.png';
import {getFontFamily, getTextStyle, isRTL} from '../utils/locale';
import firestore from '@react-native-firebase/firestore';

const screenWidth = Dimensions.get('window').width;
const padding = 20;
const tabWidth = (screenWidth - padding) / 2;
const cardWidth = (screenWidth - 30) / 2;
const DesignCard = ({item, onPress}) => {
  const [isLoading, setIsLoading] = useState(true);
  const [imageSize, setImageSize] = useState({width: cardWidth, height: 200});
  const isMoodboard = item.type === 'moodboard';
  const isAd = item.type === 'ad';
  const navigation = useNavigation();

  useEffect(() => {
    const uri = item.imageUrl || item.previewUrl;
    if (uri) {
      Image.getSize(
        uri,
        (width, height) => {
          const ratio = height / width;
          const calculatedHeight = cardWidth * ratio;
          setImageSize({width: cardWidth, height: calculatedHeight});
        },
        () => setImageSize({width: cardWidth, height: 100}),
      );
    }
  }, [item]);

  return (
    <TouchableOpacity
      onPress={onPress}
      style={[styles.designCard, {height: imageSize.height}]}>
      <View style={[styles.imageWrapper, {height: imageSize.height}]}>
        <Image
          source={{uri: item.imageUrl || item.previewUrl}}
          style={[styles.image, {height: imageSize.height}]}
          resizeMode="cover"
          onLoadEnd={() => setIsLoading(false)}
        />
        {isLoading && (
          <View style={styles.imageOverlay}>
            <Spinner size="small" />
          </View>
        )}
        {!isMoodboard && !isAd && (
          <>
            <View style={styles.iconContainer}>
              <TouchableOpacity
                onPress={() =>
                  navigation.navigate('ARScreen', {
                    design: item,
                  })
                }>
                <AppIcon iconSource={cameraIcon} size={20} color={'#C85D7C'} />
              </TouchableOpacity>
            </View>
            <View style={styles.iconContainer2}>
              <AppIcon iconSource={heartIcon} size={20} color={'#C85D7C'} />
            </View>
          </>
        )}
      </View>
    </TouchableOpacity>
  );
};

const HomeScreen = ({navigation}) => {
  const {user} = useContext(UserContext);
  const [designs, setDesigns] = useState([]);
  const [filterDesigns, setFilterDesigns] = useState('all');
  const [following, setFollowing] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const underlinePosition = useRef(new Animated.Value(0)).current;
  const hasCheckedInstructions = useRef(false);
  const {t} = useTranslation();
  const fetchFeed = async () => {
    setLoading(true);
    try {
      const [designList, moodboardList] = await Promise.all([
        getDesigns(),
        getAllMoodboards(),
      ]);

      const combined = [...designList, ...moodboardList].sort(
        (a, b) => b.createdAt?.toMillis?.() - a.createdAt?.toMillis?.(),
      );

      setDesigns(combined);
    } catch (error) {
      console.error('Error fetching feed:', error);
    }
    setLoading(false);
  };
  useFocusEffect(
    useCallback(() => {
      const onBackPress = () => true; // disable Android back
      const backSub = BackHandler.addEventListener(
        'hardwareBackPress',
        onBackPress,
      );
      const gestureSub = navigation.addListener('beforeRemove', e =>
        e.preventDefault(),
      );
      return () => {
        backSub.remove();
        gestureSub();
      };
    }, [navigation]),
  );

  const onRefresh = useCallback(async () => {
    if (refreshing) return;
    setRefreshing(true);
    try {
      await fetchFeed();
    } catch (error) {
      console.error('Error refreshing feed:', error);
    }
    setRefreshing(false);
  }, [refreshing]);

  useEffect(() => {
    if (!hasCheckedInstructions.current && user && !user.hasSeenInstructions) {
      hasCheckedInstructions.current = true;
      setTimeout(() => {
        navigation.navigate('Instructions');
      }, 100);
    }
  }, [user]);

  useEffect(() => {
    Animated.timing(underlinePosition, {
      toValue: filterDesigns === 'all' ? 10 : tabWidth + 10,
      duration: 300,
      useNativeDriver: false,
    }).start();
  }, [filterDesigns]);

  useEffect(() => {
    if (user?.nailCrewFollowing && Array.isArray(user.nailCrewFollowing)) {
      setFollowing(user.nailCrewFollowing);
    }

    InteractionManager.runAfterInteractions(fetchFeed);
  }, [filterDesigns, user]);

  const filteredDesigns = useMemo(() => {
    return filterDesigns === 'all'
      ? designs
      : designs.filter(design => following.includes(design.creatorId));
  }, [designs, filterDesigns, following]);
  const ad = {
    imageUrl:
      'https://ae-pic-a1.aliexpress-media.com/kf/H92758e3e2165402ca4197eebeb7942bax.jpg_960x960q75.jpg_.avif',
    adUrl:
      'https://he.aliexpress.com/item/2031333400.html?src=google&pdp_npi=4%40dis%21ILS%219.14%215.74%21%21%21%21%21%40%2166443253872%21ppc%21%21%21&src=google&albch=shopping&acnt=494-037-6276&isdl=y&slnk=&plac=&mtctp=&albbt=Google_7_shopping&aff_platform=google&aff_short_key=UneMJZVf&gclsrc=aw.ds&albagn=888888&ds_e_adid=&ds_e_matchtype=&ds_e_device=c&ds_e_network=x&ds_e_product_group_id=&ds_e_product_id=he2031333400&ds_e_product_merchant_id=107466647&ds_e_product_country=IL&ds_e_product_language=iw&ds_e_product_channel=online&ds_e_product_store_id=&ds_url_v=2&albcp=19374052534&albag=&isSmbAutoCall=false&needSmbHouyi=false&gad_source=1&gad_campaignid=17338778107&gbraid=0AAAAADznYb-llCeZMAedgoyA_wamJ_mnt&gclid=Cj0KCQjwlYHBBhD9ARIsALRu09psm-K7hhUMLvP74Q4XtRsV6C_PlQFSmvjHJx81QsNbfUOPVyOyeLMaAqQxEALw_wcB&gatewayAdapt=glo2isr',
    id: 'ad1', // give it an id
    type: 'ad',
  };
  const renderItem = useCallback(
    ({item, index}) => {
      const isAd = index % 7 === 0;

      const cardItem = isAd ? ad : item;

      return (
        <DesignCard
          item={cardItem}
          onPress={() => {
            if (cardItem.type === 'ad') {
              Linking.openURL(cardItem.adUrl);
            } else {
              navigation.navigate(
                cardItem.type === 'moodboard'
                  ? 'SingleMoodboard'
                  : 'SingleDesign',
                {[cardItem.type]: cardItem},
              );
            }
          }}
        />
      );
    },
    [navigation],
  );

  return (
    <View style={styles.container}>
      <FlatList
        data={isSearching ? searchResults : filteredDesigns}
        keyExtractor={item => item.id}
        numColumns={2}
        renderItem={renderItem}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={['#C85D7C']}
            tintColor={'#C85D7C'}
          />
        }
        columnWrapperStyle={styles.row}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <>
            <Header />
            <SearchBar
              mode="tag"
              onSearch={async tag => {
                setIsSearching(true);
                setSearchQuery(tag);
                try {
                  const snapshot = await firestore()
                    .collection('designs')
                    .where('tags', 'array-contains', tag.toLowerCase())
                    .get();

                  const results = snapshot.docs.map(doc => ({
                    id: doc.id,
                    ...doc.data(),
                  }));

                  setSearchResults(results);
                } catch (err) {
                  console.error('Search failed:', err);
                  setSearchResults([]);
                }
              }}
              onClear={() => {
                setIsSearching(false);
                setSearchResults([]);
              }}
            />
            {!isSearching && (
              <View style={styles.navContainer}>
                <TouchableOpacity
                  style={[
                    styles.navButton,
                    filterDesigns === 'all' && styles.activeNav,
                  ]}
                  onPress={() => setFilterDesigns('all')}>
                  <Text style={[styles.navText, getTextStyle()]}>
                    {t('HomeScreen.for_you')}
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.navButton,
                    filterDesigns === 'following' && styles.activeNav,
                  ]}
                  onPress={() => setFilterDesigns('following')}>
                  <Text style={[styles.navText, getTextStyle()]}>
                    {t('HomeScreen.following')}
                  </Text>
                </TouchableOpacity>
                <Animated.View
                  style={[
                    styles.underline,
                    {
                      width: tabWidth - 20,
                      left: underlinePosition,
                      opacity: 1,
                    },
                  ]}
                />
              </View>
            )}
            {isSearching && searchQuery ? (
              <Text
                style={{
                  fontSize: 18,
                  fontWeight: '600',
                  marginStart: 10,
                  marginBottom: 10,
                }}>
                {t('SearchBar.you_searched_for')} #{searchQuery}
              </Text>
            ) : null}
          </>
        }
        ListEmptyComponent={() =>
          loading ? (
            <Spinner />
          ) : (
            <View style={styles.emptyContainer}>
              <Text style={[styles.emptyText, getTextStyle()]}>
                {isSearching
                  ? t('SearchBar.no_results_found')
                  : t('HomeScreen.you_are_not_following')}
              </Text>
            </View>
          )
        }
        initialNumToRender={6}
        maxToRenderPerBatch={6}
        updateCellsBatchingPeriod={40}
        windowSize={9}
        removeClippedSubviews={Platform.OS === 'android'}
      />
    </View>
  );
};

export default HomeScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    paddingHorizontal: 10,
  },
  navContainer: {
    flexDirection: 'row',
    width: '100%',
    marginBottom: 20,
  },
  navButton: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 15,
  },
  navText: {
    fontSize: 18,
    fontWeight: '400',
    fontFamily: getFontFamily(),
  },
  underline: {
    position: 'absolute',
    bottom: 8,
    height: 2,
    backgroundColor: '#000',
    borderRadius: 5,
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
  row: {
    justifyContent: 'space-between',
    paddingHorizontal: 5,
    paddingBottom: 5,
  },
  designCard: {
    width: '48%',
    marginBottom: 10,
    backgroundColor: '#fff',
    borderRadius: 10,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 5,
    shadowOffset: {width: 0, height: 4},
    elevation: 8,
  },
  imageWrapper: {
    width: '100%',
    borderRadius: 10,
    overflow: 'hidden',
    backgroundColor: '#eee',
  },
  image: {
    width: '100%',
    borderRadius: 10,
  },
  imageOverlay: {
    position: 'absolute',
    top: 0,
    start: 0,
    end: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.7)',
    borderRadius: 10,
    zIndex: 1,
  },
  iconContainer: {
    position: 'absolute',
    bottom: 8,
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
  iconContainer2: {
    position: 'absolute',
    bottom: 45,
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
});
