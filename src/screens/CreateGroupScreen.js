import React, {
  useContext,
  useEffect,
  useState,
  useCallback,
  useMemo,
} from 'react';
import {
  View,
  Text,
  FlatList,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  Image,
} from 'react-native';
import {UserContext} from '../context/UserContext';
import {getUserById} from '../utils/firestore';
import {createGroupChat} from '../utils/chatService';
import Header from '../components/Header';
import SearchBar from '../components/SearchBar'; // ✅ your new reusable search bar
import {useTranslation} from 'react-i18next';
import {getFlexDirection, getTextStyle} from '../utils/locale';
const groupImages = [
  'https://firebasestorage.googleapis.com/v0/b/nail-it-76e64.firebasestorage.app/o/groupDefaults%2Fgroup1.png?alt=media&token=b14fda93-e953-46f1-9e75-e29953c586d4',
  'https://firebasestorage.googleapis.com/v0/b/nail-it-76e64.firebasestorage.app/o/groupDefaults%2Fgroup10.png?alt=media&token=02ffa2db-327c-44c3-a887-09ff487e75de',
  'https://firebasestorage.googleapis.com/v0/b/nail-it-76e64.firebasestorage.app/o/groupDefaults%2Fgroup2.png?alt=media&token=4a513fe2-b35b-4689-8dac-95e0b6cd94c2',
  'https://firebasestorage.googleapis.com/v0/b/nail-it-76e64.firebasestorage.app/o/groupDefaults%2Fgroup3.png?alt=media&token=25d2ddc9-a731-470d-9214-7deccab9de0b',
  'https://firebasestorage.googleapis.com/v0/b/nail-it-76e64.firebasestorage.app/o/groupDefaults%2Fgroup4.png?alt=media&token=cb553442-f3f0-4a18-8cd9-bbf8a249c790',
  'https://firebasestorage.googleapis.com/v0/b/nail-it-76e64.firebasestorage.app/o/groupDefaults%2Fgroup5.png?alt=media&token=6b43a466-a670-4799-a656-1b616f2c2117',
  'https://firebasestorage.googleapis.com/v0/b/nail-it-76e64.firebasestorage.app/o/groupDefaults%2Fgroup6.png?alt=media&token=c7c3f73b-66dc-409d-a16c-4e314cc2616d',
  'https://firebasestorage.googleapis.com/v0/b/nail-it-76e64.firebasestorage.app/o/groupDefaults%2Fgroup7.png?alt=media&token=0ca2a63d-5d12-4f51-9699-df493a2cf845',
  'https://firebasestorage.googleapis.com/v0/b/nail-it-76e64.firebasestorage.app/o/groupDefaults%2Fgroup8.png?alt=media&token=3946a5a1-8e83-44c7-b47d-a95078c56755',
  'https://firebasestorage.googleapis.com/v0/b/nail-it-76e64.firebasestorage.app/o/groupDefaults%2Fgroup9.png?alt=media&token=b87015f1-d278-49f3-b41c-1255078b4102',
];

const CreateGroupScreen = ({navigation}) => {
  const {user} = useContext(UserContext);
  const [groupName, setGroupName] = useState('');
  const [users, setUsers] = useState([]);
  const [selectedUsers, setSelectedUsers] = useState([]);
  const {t} = useTranslation();
  useEffect(() => {
    const loadConnections = async () => {
      const allIds = new Set([
        ...(user?.nailCrewFollowers || []),
        ...(user?.nailCrewFollowing || []),
      ]);
      const usersData = await Promise.all(
        Array.from(allIds).map(id => getUserById(id)),
      );
      const validUsers = usersData.filter(Boolean).map(u => ({
        id: u.id,
        ...u,
      }));
      setUsers(validUsers);
    };
    loadConnections();
  }, [user]);

  const addUserFromSearch = useCallback(
    async userId => {
      const alreadyInList = users.find(u => u.id === userId);
      if (!alreadyInList) {
        const newUser = await getUserById(userId);
        if (newUser) {
          const fullUser = {id: newUser.id, ...newUser};
          setUsers(prev => [...prev, fullUser]);
          setSelectedUsers(prev => [...prev, fullUser.id]);
        }
      } else {
        // ✅ if already in list, just select them
        setSelectedUsers(prev =>
          prev.includes(userId) ? prev : [...prev, userId],
        );
      }
    },
    [users],
  );

  const toggleSelectUser = useCallback(userId => {
    setSelectedUsers(prev =>
      prev.includes(userId)
        ? prev.filter(id => id !== userId)
        : [...prev, userId],
    );
  }, []);

  const handleCreateGroup = useCallback(async () => {
    if (!groupName.trim()) return;
    const randomImage =
      groupImages[Math.floor(Math.random() * groupImages.length)];
    const chatId = await createGroupChat(
      user.id,
      selectedUsers,
      groupName,
      randomImage,
    );
    navigation.replace('ChatRoom', {
      chatId,
      chatName: groupName,
      groupImage: randomImage,
    });
  }, [groupName, selectedUsers, user, navigation]);

  const renderItem = useCallback(
    ({item}) => {
      const isSelected = selectedUsers.includes(item.id);
      return (
        <TouchableOpacity
          key={item.id}
          onPress={() => toggleSelectUser(item.id)}
          style={[styles.chatItem, isSelected && styles.selectedItem]}>
          <Image
            source={{
              uri: item.profileImage || 'https://via.placeholder.com/50',
            }}
            style={styles.chatProfileImage}
          />
          <View style={[styles.chatTextBubble, getTextStyle()]}>
            <Text style={[styles.chatTitle, getTextStyle()]}>{item.name}</Text>
            <Text style={[styles.accountType, getTextStyle()]}>
              {item.type === 'professional' ? 'Pro Account' : 'Personal'}
            </Text>
          </View>
        </TouchableOpacity>
      );
    },
    [selectedUsers, toggleSelectUser],
  );

  return (
    <SafeAreaView style={styles.container}>
      <Header />
      <TextInput
        placeholder={t('CreateGroupScreen.enter_community_name')}
        value={groupName}
        onChangeText={setGroupName}
        style={[styles.input, getTextStyle()]}
        placeholderTextColor="#999"
      />
      <SearchBar onUserSelect={addUserFromSearch} mode={'user'} />
      <FlatList
        data={users}
        keyExtractor={item => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.listContainer}
      />
      <TouchableOpacity style={styles.createButton} onPress={handleCreateGroup}>
        <Text style={[styles.createButtonText, getTextStyle()]}>
          {t('CreateGroupScreen.create_community')}
        </Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
};

export default CreateGroupScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  input: {
    borderColor: '#ccc',
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 16,
    marginBottom: 8,
    marginHorizontal: 20,
    marginTop: 16,
  },
  listContainer: {
    paddingBottom: 20,
  },
  chatItem: {
    flexDirection: getFlexDirection('row'),
    alignItems: 'center',
    padding: 12,
    marginBottom: 10,
    borderRadius: 30,
    backgroundColor: '#F4EAEA',
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowOffset: {width: 0, height: 2},
    shadowRadius: 4,
    marginHorizontal: 20,
  },
  selectedItem: {
    backgroundColor: '#EAD6DC',
    borderWidth: 1,
    borderColor: '#C85D7C',
  },
  chatProfileImage: {
    width: 50,
    height: 50,
    borderRadius: 25,
    marginEnd: 12,
    backgroundColor: '#ccc',
  },
  chatTextBubble: {
    flex: 1,
  },
  chatTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#111',
  },
  accountType: {
    fontSize: 13,
    color: 'gray',
  },
  createButton: {
    backgroundColor: '#C85D7C',
    paddingVertical: 14,
    marginHorizontal: 20,
    marginTop: 16,
    marginBottom: 30,
    alignItems: 'center',
    borderRadius: 12,
  },
  createButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
});
