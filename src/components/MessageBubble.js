import React, {useContext} from 'react';
import {View, Text, StyleSheet, TouchableOpacity, Alert} from 'react-native';
import {UserContext} from '../context/UserContext';
import {deleteMessage} from '../utils/chatService';

const MessageBubble = ({message, isOwn, chatId, isGroup, adminId}) => {
  const {user} = useContext(UserContext);
  const currentUserId = user._user.uid;

  const canDelete =
    message.senderId === currentUserId ||
    (isGroup && adminId === currentUserId);

  const confirmDelete = () => {
    Alert.alert(
      'Delete Message',
      'Are you sure you want to delete this message?',
      [
        {text: 'Cancel', style: 'cancel'},
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            console.log('🧼 Attempting to delete message...');
            console.log('👤 Current user ID:', currentUserId);
            console.log('✉️ Message sender ID:', message.senderId);
            console.log('👥 Is Group:', isGroup);
            console.log('👑 Group Admin ID:', adminId);
            console.log('🔑 Chat ID:', chatId);
            console.log('🧾 Message ID:', message.id);
            deleteMessage(chatId, message.id);
          },
        },
      ],
    );
  };

  return (
    <TouchableOpacity
      onLongPress={canDelete ? confirmDelete : null}
      style={[styles.bubble, isOwn ? styles.ownBubble : styles.otherBubble]}>
      <Text>{message.text}</Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  bubble: {
    marginVertical: 4,
    padding: 10,
    borderRadius: 10,
    maxWidth: '80%',
  },
  ownBubble: {
    alignSelf: 'flex-end',
    backgroundColor: '#DCF8C6',
  },
  otherBubble: {
    alignSelf: 'flex-start',
    backgroundColor: '#E5E5EA',
  },
});

export default MessageBubble;
