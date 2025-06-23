import React, {useEffect, useState} from 'react';
import {
  View,
  FlatList,
  TouchableOpacity,
  Image,
  StyleSheet,
  ActivityIndicator,
  Text,
} from 'react-native';
import firestore from '@react-native-firebase/firestore';
import {useNavigation, useRoute} from '@react-navigation/native';

const DesignPickerScreen = () => {
  const [designs, setDesigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigation = useNavigation();
  const route = useRoute();
  const onSelect = route.params?.onSelect;

  useEffect(() => {
    const fetchDesigns = async () => {
      try {
        const snapshot = await firestore()
          .collection('designs')
          .orderBy('createdAt', 'desc')
          .limit(100)
          .get();

        const items = snapshot.docs.map(doc => ({
          id: doc.id,
          imageUrl: doc.data().imageUrl,
        }));

        setDesigns(items);
      } catch (error) {
        console.error('Failed to fetch designs:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchDesigns();
  }, []);

  const handleSelect = imageUrl => {
    if (onSelect) {
      onSelect(imageUrl);
    }
    navigation.goBack();
  };

  const renderItem = ({item}) => (
    <TouchableOpacity
      onPress={() => handleSelect(item.imageUrl)}
      style={styles.imageWrapper}>
      <Image source={{uri: item.imageUrl}} style={styles.image} />
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      {loading ? (
        <ActivityIndicator size="large" color="#C85D7C" />
      ) : designs.length === 0 ? (
        <Text style={styles.emptyText}>No designs found.</Text>
      ) : (
        <FlatList
          data={designs}
          renderItem={renderItem}
          keyExtractor={item => item.id}
          numColumns={3}
          contentContainerStyle={styles.grid}
        />
      )}
    </View>
  );
};

export default DesignPickerScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    padding: 10,
  },
  grid: {
    paddingBottom: 20,
  },
  imageWrapper: {
    width: '30%',
    aspectRatio: 1,
    margin: '1.5%',
    borderRadius: 10,
    overflow: 'hidden',
    backgroundColor: '#eee',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  emptyText: {
    textAlign: 'center',
    fontSize: 16,
    color: 'gray',
    marginTop: 30,
  },
});
