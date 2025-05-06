// components/SearchIcon.js
import React, {useState} from 'react';
import {
  TouchableOpacity,
  Image,
  StyleSheet,
  Modal,
  View,
  TextInput,
  FlatList,
  Text,
  Pressable,
} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import firestore from '@react-native-firebase/firestore';

const SearchIcon = () => {
  const [modalVisible, setModalVisible] = useState(false);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const navigation = useNavigation();
  const [clickable, setClickable] = useState(false);

  const handleSearch = async () => {
    if (!query.trim()) return;

    const snapshot = await firestore()
      .collection('users')
      .where('name', '>=', query)
      .where('name', '<=', query + '\uf8ff')
      .get();
    console.log(snapshot);
    const matches = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
    }));
    console.log(matches);
    setResults(matches);
  };

  const goToUserProfile = userId => {
    setModalVisible(false);
    setQuery('');
    navigation.navigate('Home', {
      screen: 'UserProfile',
      params: {userId},
    });
  };

  const closeModal = () => {
    setModalVisible(false);
    setQuery('');
    setResults([]);
  };

  return (
    <>
      <TouchableOpacity
        onPress={() => setModalVisible(true)}
        style={styles.iconContainer}>
        <Image
          source={require('../assets/icons/search.png')}
          style={styles.icon}
        />
      </TouchableOpacity>

      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={closeModal}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.header}>
              <Text style={styles.title}>Search Users</Text>
              <Pressable onPress={closeModal} style={styles.closeButton}>
                <Text style={styles.closeText}>✕</Text>
              </Pressable>
            </View>

            <TextInput
              placeholder="Enter full name"
              value={query}
              onChangeText={setQuery}
              onSubmitEditing={handleSearch}
              style={styles.input}
              autoFocus
            />

            <FlatList
              data={results}
              keyExtractor={item => item.id}
              renderItem={({item}) => (
                <TouchableOpacity
                  style={styles.resultItem}
                  onPress={() => goToUserProfile(item.id)}>
                  <Text style={styles.nameText}>{item.name}</Text>
                </TouchableOpacity>
              )}
              ListEmptyComponent={
                query.trim().length > 0 ? (
                  <Text style={styles.noResults}>No users found.</Text>
                ) : null
              }
            />
          </View>
        </View>
      </Modal>
    </>
  );
};

const styles = StyleSheet.create({
  icon: {
    width: 24,
    height: 24,
    resizeMode: 'contain',
    tintColor: '#616681', // 💅 matches your theme
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.35)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#FDF3F3', // 💖 soft rose white
    width: '90%',
    maxHeight: '80%',
    borderRadius: 20,
    padding: 20,
    elevation: 8,
    shadowColor: '#C85D7C',
    shadowOpacity: 0.3,
    shadowRadius: 8,
    shadowOffset: {width: 0, height: 4},
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: '#C85D7C',
  },
  closeButton: {
    padding: 4,
  },
  closeText: {
    fontSize: 22,
    color: '#999',
  },
  input: {
    borderWidth: 1,
    borderColor: '#C85D7C',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    backgroundColor: 'white',
    color: '#333',
    fontSize: 16,
    marginBottom: 16,
  },
  resultItem: {
    paddingVertical: 12,
    borderBottomColor: '#FADBDD',
    borderBottomWidth: 1,
  },
  nameText: {
    fontSize: 16,
    color: '#222',
  },
  noResults: {
    textAlign: 'center',
    color: '#999',
    marginTop: 20,
  },
});

export default SearchIcon;
