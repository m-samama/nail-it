import React, {useEffect, useState, useContext, useCallback} from 'react';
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
import {UserContext} from '../context/UserContext';
import {getUserMoodboardsList} from '../utils/firestore'; // 👈 (new function)

const MyMoodboardsScreen = ({navigation, route}) => {
  const {previousScreen} = route.params || {};
  const {user} = useContext(UserContext);
  const [moodboards, setMoodboards] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchMoodboards = useCallback(async () => {
    setLoading(true);
    const boards = await getUserMoodboardsList(user.uid); // 🔥 fetch all moodboards
    setMoodboards(boards);
    setLoading(false);
  }, [user.uid]);

  useEffect(() => {
    fetchMoodboards();
  }, [fetchMoodboards]);

  const renderItem = useCallback(
    ({item}) => (
      <View style={styles.designCard}>
        <Image source={{uri: item.imageUrl}} style={styles.image} />
      </View>
    ),
    [],
  );

  return (
    <View style={styles.container}>
      <FlatList
        data={moodboards}
        keyExtractor={item => item.id}
        numColumns={2}
        columnWrapperStyle={styles.row}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={<Header />}
        renderItem={renderItem}
        ListEmptyComponent={
          loading ? (
            <Spinner />
          ) : (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>No moodboards yet.</Text>
            </View>
          )
        }
      />
    </View>
  );
};

export default MyMoodboardsScreen;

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
