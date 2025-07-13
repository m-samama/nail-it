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
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  Image,
} from 'react-native';
import {UserContext} from '../context/UserContext';
import {getUserById} from '../utils/firestore';
import {createOrGetSingleChat, sendMessage} from '../utils/chatService';
import Header from '../components/Header';
import SearchBar from '../components/SearchBar';
import {useTranslation} from 'react-i18next';
import {getTextStyle} from '../utils/locale';
import {firestore} from '../firebase';
import {serverTimestamp} from '@react-native-firebase/firestore';
const NewChat = ({navigation, route}) => {
  const {user} = useContext(UserContext);
  const [users, setUsers] = useState([]);
  const {t} = useTranslation();
  // const {sharedDesign} = route.params;

  useEffect(() => {
    const loadConnections = async () => {
      const allIds = new Set([
        ...(user?.nailCrewFollowers || []),
        ...(user?.nailCrewFollowing || []),
      ]);

      const usersData = await Promise.all(
        Array.from(allIds).map(id => getUserById(id)),
      );

      setUsers(usersData.filter(Boolean));
    };

    loadConnections();
  }, [user]);

  const handleUserPress = useCallback(
    async selectedUser => {
      const chatId = await createOrGetSingleChat(user.id, selectedUser.id);
      if (!chatId) return;

      // SHARE DESIGN IF IT EXISTS
      if (route.params?.sharedDesign) {
        const design = route.params.sharedDesign;

        try {
          console.log('Sending shared design (from list):', design);

          await firestore()
            .collection('chats')
            .doc(chatId)
            .collection('messages')
            .add({
              type: 'design',
              designId: design.id,
              imageUrl: design.imageUrl,
              timestamp: firestore.FieldValue.serverTimestamp(),
              senderId: user.id,
            });

          console.log('✅ Design shared in chat:', chatId);
        } catch (err) {
          console.error('❌ Failed to send design:', err);
        }
      }

      navigation.navigate('ChatRoom', {
        chatId,
        chatName: selectedUser.name,
      });
    },
    [navigation, user.id, route.params?.sharedDesign],
  );

  const renderItem = useCallback(
    ({item}) => (
      <TouchableOpacity
        style={styles.chatItem}
        onPress={() => handleUserPress(item)}>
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
    ),
    [handleUserPress],
  );

  const memoizedUsers = useMemo(() => users, [users]);

  return (
    <SafeAreaView style={styles.container}>
      <Header />
      <SearchBar
        mode={'user'}
        onUserSelect={async userId => {
          const selectedUser = await getUserById(userId);
          if (!selectedUser) return;

          const chatId = await createOrGetSingleChat(user.id, selectedUser.id);
          if (!chatId) return;

          // SHARE DESIGN IF IT EXISTS
          if (route.params?.sharedDesign) {
            const design = route.params.sharedDesign;

            try {
              console.log('Sending shared design:', design);

              await firestore()
                .collection('chats')
                .doc(chatId)
                .collection('messages')
                .add({
                  type: 'design',
                  designId: design.id,
                  imageUrl: design.imageUrl,
                  timestamp: firestore.FieldValue.serverTimestamp(),
                  senderId: user.id,
                });

              console.log('✅ Design shared in chat:', chatId);
            } catch (err) {
              console.error('❌ Failed to send design:', err);
            }
          }

          navigation.navigate('ChatRoom', {
            chatId,
            chatName: selectedUser.name,
          });
        }}
      />
      <FlatList
        data={memoizedUsers}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.listContainer}
        renderItem={renderItem}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={getTextStyle()}>{t('NewChat.no_followers_yet')}</Text>
          </View>
        }
      />
    </SafeAreaView>
  );
};

export default NewChat;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    paddingHorizontal: 16,
    paddingTop: 20,
    paddingBottom: 10,
  },
  listContainer: {
    paddingBottom: 20,
  },
  chatItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    marginHorizontal: 16,
    marginVertical: 6,
    borderRadius: 30,
    backgroundColor: '#F4EAEA',
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowOffset: {width: 0, height: 2},
    shadowRadius: 4,
    position: 'relative',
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
    paddingVertical: 4,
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
  empty: {
    marginTop: 50,
    alignItems: 'center',
  },
  searchBar: {
    backgroundColor: 'white',
    borderWidth: 1,
    marginHorizontal: 10,
    borderRadius: 15,
    paddingHorizontal: 8,
    paddingVertical: 5,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchText: {
    fontSize: 13,
    color: '#616681',
    marginStart: 4,
  },
});
