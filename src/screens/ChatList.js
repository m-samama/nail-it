import React, {useEffect, useState, useContext, useCallback} from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Image,
} from 'react-native';
import firestore from '@react-native-firebase/firestore';
import {UserContext} from '../context/UserContext';
import {getUserById} from '../utils/firestore';
import {SafeAreaView} from 'react-native';
import {deleteChat} from '../utils/chatService';

const ChatList = ({navigation}) => {
  const {user} = useContext(UserContext);
  const [chats, setChats] = useState([]);

  useEffect(() => {
    if (!user) return;

    const unsubscribe = firestore()
      .collection('chats')
      .where('members', 'array-contains', user.uid)
      .orderBy('updatedAt', 'desc')
      .onSnapshot(async snapshot => {
        const chatPromises = snapshot.docs.map(async doc => {
          const data = doc.data();
          let title = 'Community';
          let photoURL = null;

          if (!data.isGroup) {
            const otherUserId = data.members.find(id => id !== user.uid);
            const otherUser = await getUserById(otherUserId);
            title = otherUser?.name || 'User';
            photoURL = otherUser?.profileImage || null;
          } else {
            title = data.groupName || 'Unnamed Community';
            photoURL = data.groupImage || null;
          }

          if (photoURL) Image.prefetch(photoURL);

          return {
            id: doc.id,
            title,
            lastMessage: data.lastMessage?.text || 'No messages yet',
            photoURL,
            unreadCount: data.unreadCount || 0,
          };
        });

        const chatData = await Promise.all(chatPromises);
        setChats(chatData);
      });

    return () => unsubscribe();
  }, [user]);

  const handleChatPress = useCallback(
    chat => {
      navigation.navigate('ChatRoom', {
        chatId: chat.id,
        chatName: chat.title,
      });
    },
    [navigation],
  );

  const handleLongPress = useCallback(chatId => {
    Alert.alert('Delete Chat', 'Are you sure?', [
      {text: 'Cancel', style: 'cancel'},
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => deleteChat(chatId),
      },
    ]);
  }, []);

  const MemoizedChatItem = React.memo(({item}) => (
    <TouchableOpacity
      onPress={() => handleChatPress(item)}
      onLongPress={() => handleLongPress(item.id)}
      style={styles.chatItem}>
      <Image
        source={{uri: item.photoURL || 'https://via.placeholder.com/50'}}
        style={styles.chatProfileImage}
      />
      <View style={styles.chatTextBubble}>
        <Text style={styles.chatTitle}>{item.title}</Text>
        <Text style={styles.lastMessage}>{item.lastMessage}</Text>
      </View>
      {item.unreadCount > 0 && (
        <View style={styles.unreadBadge}>
          <Text style={styles.unreadText}>{item.unreadCount}</Text>
        </View>
      )}
    </TouchableOpacity>
  ));

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Image source={{uri: user.profileImage}} style={styles.profileImage} />
        <View>
          <Text style={styles.welcomeText}>Welcome back,</Text>
          <Text style={styles.userName}>{user.name}</Text>
        </View>
        <View style={styles.chatButtons}>
          <TouchableOpacity
            style={styles.chatButton}
            onPress={() => navigation.navigate('NewChat')}>
            <Text style={styles.chatButtonText}>+ Chat</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.chatButton}
            onPress={() => navigation.navigate('CreateGroup')}>
            <Text style={styles.chatButtonText}>+ Community</Text>
          </TouchableOpacity>
        </View>
      </View>
      <FlatList
        data={chats}
        keyExtractor={item => item.id}
        renderItem={({item}) => <MemoizedChatItem item={item} />}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text>No chats yet</Text>
          </View>
        }
      />
    </SafeAreaView>
  );
};

export default ChatList;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    backgroundColor: '#F0F0F0',
    borderBottomWidth: 1,
    borderBottomColor: '#ddd',
    justifyContent: 'space-between',
    marginBottom: 32,
  },
  profileImage: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 10,
  },
  welcomeText: {
    fontSize: 14,
    color: 'gray',
  },
  userName: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  chatButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  chatButton: {
    backgroundColor: '#C85D7C',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  chatButtonText: {
    color: '#fff',
    fontWeight: 'bold',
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
    marginRight: 12,
  },
  chatTextBubble: {
    borderRadius: 20,
    paddingVertical: 8,
    paddingHorizontal: 14,
    flex: 1,
  },
  chatTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#111',
  },
  lastMessage: {
    fontSize: 13,
    color: 'gray',
    marginTop: 2,
  },
  unreadBadge: {
    position: 'absolute',
    right: 15,
    top: 20,
    backgroundColor: '#C85D7C',
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  unreadText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  emptyContainer: {
    marginTop: 50,
    alignItems: 'center',
  },
});
