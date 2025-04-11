import React, {useEffect, useState, useContext} from 'react';
import {
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  View,
} from 'react-native';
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
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={10}>
        {isGroup && isAdmin && (
          <TouchableOpacity style={styles.editButton} onPress={handleEditGroup}>
            <Text style={styles.editButtonText}>Edit Community</Text>
          </TouchableOpacity>
        )}

        <FlatList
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

        <View style={styles.inputWrapper}>
          <MessageInput chatId={chatId} />
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default ChatRoom;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#fff',
  },
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  editButton: {
    backgroundColor: '#C85D7C',
    paddingVertical: 12,
    paddingHorizontal: 24,
    margin: 20,
    borderRadius: 10,
    alignItems: 'center',
    alignSelf: 'center',
  },
  editButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 14,
  },
  messageList: {
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  inputWrapper: {
    paddingHorizontal: 16,
    paddingBottom: 8,
    backgroundColor: '#fff',
  },
});
