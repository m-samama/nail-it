import React, {useEffect, useState, useContext} from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableWithoutFeedback,
  Keyboard,
  Platform,
} from 'react-native';
import {UserContext} from '../context/UserContext';
import {listenToMessages} from '../utils/chatService';
import MessageInput from '../components/MessageInput';
import MessageBubble from '../components/MessageBubble';
import {SafeAreaView} from 'react-native-safe-area-context';
const ChatRoom = ({route}) => {
  const {chatId, chatName} = route.params;
  const {user} = useContext(UserContext);
  const [messages, setMessages] = useState([]);

  useEffect(() => {
    const unsubscribe = listenToMessages(chatId, setMessages);
    return () => unsubscribe();
  }, [chatId]);

  return (
    <SafeAreaView style={styles.container}>
      <FlatList
        style={{flex: 1}}
        data={messages}
        keyExtractor={item => item.id}
        renderItem={({item}) => (
          <MessageBubble
            message={item}
            isOwn={item.senderId === user._user.uid}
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
  inner: {
    flex: 1,
    justifyContent: 'space-between',
  },
  messageList: {
    padding: 10,
    paddingBottom: 20,
  },
});
