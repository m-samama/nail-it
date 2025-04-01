import React, {useEffect, useState, useContext} from 'react';
import {View, Text, FlatList, TouchableOpacity, StyleSheet} from 'react-native';
import firestore from '@react-native-firebase/firestore';
import {UserContext} from '../context/UserContext';
import {getUserById} from '../utils/firestore';
import {SafeAreaView} from 'react-native';

const ChatList = ({navigation}) => {
  const {user} = useContext(UserContext);
  const [chats, setChats] = useState([]);

  useEffect(() => {
    if (!user) return;

    const fetchAndSubscribe = async () => {
      try {
        // 👇 Force Firestore to fetch fresh data from the server (bypasses local cache)
        await firestore()
          .collection('chats')
          .where('members', 'array-contains', user._user.uid)
          .orderBy('updatedAt', 'desc')
          .get({source: 'server'});

        // 👇 Now subscribe to real-time updates (which will now have the correct cache too)
        const unsubscribe = firestore()
          .collection('chats')
          .where('members', 'array-contains', user._user.uid)
          .orderBy('updatedAt', 'desc')
          .onSnapshot(async snapshot => {
            const chatData = await Promise.all(
              snapshot.docs.map(async doc => {
                const data = doc.data();

                let title = 'Group';
                if (!data.isGroup) {
                  const otherUserId = data.members.find(
                    id => id !== user._user.uid,
                  );
                  const otherUser = await getUserById(otherUserId);
                  title = otherUser?.name || 'User';
                } else {
                  title = data.groupName || 'Unnamed Group';
                }

                return {
                  id: doc.id,
                  title,
                  lastMessage: data.lastMessage?.text || 'No messages yet',
                };
              }),
            );

            setChats(chatData);
          });

        return unsubscribe;
      } catch (error) {
        console.error('🔥 Failed to fetch chats from server:', error);
      }
    };

    const unsub = fetchAndSubscribe();

    // 🔄 Clean up on unmount
    return () => {
      if (typeof unsub === 'function') unsub();
    };
  }, [user]);

  const handleChatPress = chat => {
    navigation.navigate('ChatRoom', {
      chatId: chat.id,
      chatName: chat.title,
    });
  };

  return (
    <SafeAreaView style={styles.container}>
      <TouchableOpacity
        style={styles.newChatButton}
        onPress={() => navigation.navigate('NewChat')}>
        <Text style={styles.newChatText}>+ Start New Chat</Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={styles.newGroupButton}
        onPress={() => navigation.navigate('CreateGroup')}>
        <Text style={styles.newGroupText}>+ Create Group Chat</Text>
      </TouchableOpacity>
      <FlatList
        style={{flex: 1}}
        data={chats}
        keyExtractor={item => item.id}
        renderItem={({item}) => (
          <TouchableOpacity
            onPress={() => handleChatPress(item)}
            style={styles.chatItem}>
            <Text style={styles.chatTitle}>{item.title}</Text>
            <Text style={styles.lastMessage}>{item.lastMessage}</Text>
          </TouchableOpacity>
        )}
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
  chatItem: {
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  chatTitle: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  lastMessage: {
    fontSize: 14,
    color: 'gray',
    marginTop: 4,
  },
  emptyContainer: {
    marginTop: 50,
    alignItems: 'center',
  },
  newChatButton: {
    padding: 15,
    backgroundColor: '#C85D7C',
    alignItems: 'center',
  },
  newChatText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
});
