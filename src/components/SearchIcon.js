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
  Linking,
} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import firestore from '@react-native-firebase/firestore';
import {useTranslation} from 'react-i18next';
import {getTextStyle} from '../utils/locale';
const SearchIcon = ({onUserSelect = null}) => {
  const [modalVisible, setModalVisible] = useState(false);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [noResults, setNoResults] = useState(false);
  const navigation = useNavigation();
  const {t} = useTranslation();
  const handleSearch = async input => {
    const searchText = input?.trim().toLowerCase();
    setQuery(input);

    if (!searchText) {
      setResults([]);
      setNoResults(false);
      return;
    }

    try {
      const snapshot = await firestore()
        .collection('users')
        .where('userName', '>=', searchText)
        .where('userName', '<=', searchText + '\uf8ff')
        .get();

      const matches = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
      }));

      setResults(matches);
      setNoResults(matches.length === 0);
    } catch (err) {
      console.error('Search error:', err);
      setResults([]);
      setNoResults(true);
    }
  };

  const goToUserProfile = userId => {
    setModalVisible(false);
    setQuery('');
    setResults([]);
    if (onUserSelect) {
      onUserSelect(userId);
    } else {
      navigation.navigate('Home', {
        screen: 'UserProfile',
        params: {userId},
      });
    }
  };

  const closeModal = () => {
    setModalVisible(false);
    setQuery('');
    setResults([]);
    setNoResults(false);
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
              <Text style={[styles.title, getTextStyle()]}>
                {t('SearchIcon.search_users')}
              </Text>
              <Pressable onPress={closeModal} style={styles.closeButton}>
                <Text style={[styles.closeText, getTextStyle()]}>✕</Text>
              </Pressable>
            </View>

            <TextInput
              placeholder={t('SearchIcon.enter_full_name')}
              value={query}
              onChangeText={handleSearch}
              style={[styles.input, getTextStyle()]}
              autoFocus
            />

            <FlatList
              data={results}
              keyExtractor={item => item.id}
              renderItem={({item}) => (
                <TouchableOpacity
                  style={styles.userItem}
                  onPress={() => goToUserProfile(item.id)}>
                  <Image
                    source={{
                      uri:
                        item.profileImage || 'https://via.placeholder.com/50',
                    }}
                    style={styles.userImage}
                  />
                  <View style={[styles.userInfo, getTextStyle()]}>
                    <View style={{flexDirection: 'column'}}>
                      <Text style={[styles.userName, getTextStyle()]}>
                        {item.name}
                      </Text>
                      <Text style={[styles.userHandle, getTextStyle()]}>
                        @{item.userName}
                      </Text>
                    </View>
                  </View>
                </TouchableOpacity>
              )}
              ListEmptyComponent={
                noResults && query.trim().length > 0 ? (
                  <Text style={[styles.inviteText, getTextStyle()]}>
                    {t('SearchIcon.cant_find_this_user')}{' '}
                    <Text
                      style={[styles.inviteLink, getTextStyle()]}
                      onPress={() => {
                        Linking.openURL('https://yourapp.com/invite'); // Replace this
                        closeModal(); // optional
                      }}>
                      {t('SearchIcon.invite_them_to_the_app')}
                    </Text>
                  </Text>
                ) : null
              }
              contentContainerStyle={{paddingBottom: 20}}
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
    tintColor: '#616681',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.35)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#FDF3F3',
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
  userItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    marginBottom: 10,
    borderRadius: 20,
    backgroundColor: '#F4EAEA',
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowOffset: {width: 0, height: 2},
    shadowRadius: 4,
  },
  userImage: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginEnd: 12,
    backgroundColor: '#ccc',
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    fontSize: 15,
    fontWeight: '600',
    color: '#111',
  },
  userType: {
    fontSize: 13,
    color: 'gray',
  },
  inviteText: {
    textAlign: 'center',
    color: '#666',
    marginTop: 20,
  },
  inviteLink: {
    color: '#f06292',
    fontWeight: 'bold',
  },
  userHandle: {
    fontSize: 13,
    color: '#888',
  },
});

export default SearchIcon;
