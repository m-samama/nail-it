import React, {useEffect, useState, useContext} from 'react';
import {
  View,
  FlatList,
  Text,
  TouchableOpacity,
  StyleSheet,
  Image,
} from 'react-native';
import Header from '../components/Header';
import Spinner from '../components/Spinner';
import AppIcon from '../components/AppIcon';
import cameraIcon from '../assets/icons/camera.png';
import heartIcon from '../assets/icons/heart.png';
import {UserContext} from '../context/UserContext';
import {getLikedDesigns} from '../utils/firestore';
import {navigateWithContext} from '../navigation/navigationHelpers';
const SavedScreen = ({navigation}) => {
  const {user} = useContext(UserContext);
  const [likedDesigns, setLikedDesigns] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLikedDesigns = async () => {
      setLoading(true);
      const designs = await getLikedDesigns(user.uid);
      setLikedDesigns(designs);
      setLoading(false);
    };

    fetchLikedDesigns();
  }, []);

  return (
    <View style={styles.container}>
      <FlatList
        data={likedDesigns}
        keyExtractor={item => item.id}
        numColumns={2}
        columnWrapperStyle={styles.row}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={<Header />}
        renderItem={({item}) => (
          <TouchableOpacity
            onPress={() =>
              // navigateWithContext(
              //   navigation,
              //   'Home',
              //   'SingleDesign',
              //   {design: item},
              //   'Saved',
              // )
              navigation.navigate('Home', {
                screen: 'SingleDesign',
                params: {
                  design: item,
                  previousScreen: 'Saved',
                },
              })
            }
            style={styles.designCard}>
            <View style={styles.imageWrapper}>
              <Image source={{uri: item.imageUrl}} style={styles.image} />
              <View style={styles.iconContainer}>
                <AppIcon iconSource={cameraIcon} size={20} color={'#C85D7C'} />
              </View>
              <View style={styles.iconContainer2}>
                <AppIcon iconSource={heartIcon} size={20} color={'#C85D7C'} />
              </View>
            </View>
          </TouchableOpacity>
        )}
        ListEmptyComponent={
          loading ? (
            <Spinner />
          ) : (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>
                You haven't liked any designs yet.
              </Text>
            </View>
          )
        }
      />
    </View>
  );
};

export default SavedScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    paddingHorizontal: 10,
  },
  row: {
    justifyContent: 'space-between',
    paddingHorizontal: 5,
    paddingBottom: 5,
  },
  designCard: {
    width: '48%',
    aspectRatio: 1,
    marginBottom: 10,
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 5,
    shadowOffset: {width: 0, height: 4},
    elevation: 8,
    borderRadius: 10,
  },
  imageWrapper: {
    position: 'relative',
    width: '100%',
    height: '100%',
    borderRadius: 10,
  },
  image: {
    width: '100%',
    height: '100%',
    borderRadius: 10,
  },
  iconContainer: {
    position: 'absolute',
    bottom: 8,
    right: 8,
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
    right: 8,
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
