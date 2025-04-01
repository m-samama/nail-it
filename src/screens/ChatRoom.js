import React, {useEffect, useState, useContext} from 'react';
import {Text, FlatList, StyleSheet, TouchableOpacity} from 'react-native';
import firestore from '@react-native-firebase/firestore';
import {UserContext} from '../context/UserContext';
import {listenToMessages} from '../utils/chatService';
import MessageInput from '../components/MessageInput';
import MessageBubble from '../components/MessageBubble';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useNavigation} from '@react-navigation/native';

const ChatRoom = ({route}) => {
  const {chatId, chatName} = route.params;
  const {user} = useContext(UserContext);
  const navigation = useNavigation();

  const [messages, setMessages] = useState([]);
  const [isGroup, setIsGroup] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [chat, setChat] = useState({});

  useEffect(() => {
    const unsubscribe = listenToMessages(chatId, setMessages);
    return () => unsubscribe();
  }, [chatId]);

  useEffect(() => {
    const fetchChatDetails = async () => {
      const doc = await firestore().collection('chats').doc(chatId).get();
      const data = doc.data();

      if (data?.isGroup) {
        setIsGroup(true);
        if (data.admin === user._user.uid) {
          setIsAdmin(true);
        }
      }
    };

    fetchChatDetails();
  }, [chatId]);

  useEffect(() => {
    const loadChatInfo = async () => {
      const chatDoc = await firestore().collection('chats').doc(chatId).get();
      setChat(chatDoc.data());
    };
    loadChatInfo();
  }, []);

  const handleEditGroup = () => {
    navigation.navigate('EditGroup', {chatId});
  };

  return (
    <SafeAreaView style={styles.container}>
      {isGroup && isAdmin && (
        <TouchableOpacity style={styles.editButton} onPress={handleEditGroup}>
          <Text style={styles.editButtonText}>Edit Group</Text>
        </TouchableOpacity>
      )}

      <FlatList
        style={{flex: 1}}
        data={messages}
        keyExtractor={item => item.id}
        renderItem={({item}) => (
          <MessageBubble
            message={item}
            isOwn={item.senderId === user._user.uid}
            chatId={chatId}
            isGroup={chat.isGroup}
            adminId={chat.admin}
          />
        )}
        contentContainerStyle={styles.messageList}
        keyboardShouldPersistTaps="handled"
      />

      <MessageInput chatId={chatId} />
    </SafeAreaView>
  );
};

export default ChatRoom;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  messageList: {
    padding: 10,
    paddingBottom: 20,
  },
  editButton: {
    backgroundColor: '#C85D7C',
    padding: 10,
    alignItems: 'center',
  },
  editButtonText: {
    color: '#fff',
    fontWeight: 'bold',
  },
});
