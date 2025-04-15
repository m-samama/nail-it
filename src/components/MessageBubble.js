import React, {useContext, useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  Alert,
  TouchableOpacity,
  Modal,
  Pressable,
} from 'react-native';
import {UserContext} from '../context/UserContext';
import {deleteMessage} from '../utils/chatService';

const MessageBubble = ({
  message,
  isOwn,
  chatId,
  isGroup,
  adminId,
  onImagePress,
}) => {
  const {user} = useContext(UserContext);
  const currentUserId = user.uid;

  const canDelete =
    message.senderId === currentUserId ||
    (isGroup && adminId === currentUserId);

  const confirmDelete = () => {
    Alert.alert('Delete Message', 'Are you sure?', [
      {text: 'Cancel', style: 'cancel'},
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => deleteMessage(chatId, message.id),
      },
    ]);
  };

  return (
    <View
      style={[
        styles.messageRow,
        isOwn ? styles.messageRowOwn : styles.messageRowOther,
      ]}>
      {!isOwn && (
        <Image
          source={{
            uri: message.profileImage || 'https://via.placeholder.com/30',
          }}
          style={styles.avatar}
        />
      )}

      <TouchableOpacity
        onLongPress={canDelete ? confirmDelete : null}
        activeOpacity={0.85}
        style={[styles.bubble, isOwn ? styles.bubbleOwn : styles.bubbleOther]}>
        {message.imageUrl && onImagePress && (
          <TouchableOpacity onPress={() => onImagePress(message.imageUrl)}>
            <Image
              source={{uri: message.imageUrl}}
              style={styles.messageImage}
            />
          </TouchableOpacity>
        )}

        {!!message.text && (
          <Text style={[styles.messageText, isOwn && {color: '#fff'}]}>
            {message.text}
          </Text>
        )}

        {message.timestamp && (
          <Text style={styles.timestamp}>
            {new Date(message.timestamp.toDate()).toLocaleTimeString([], {
              hour: '2-digit',
              minute: '2-digit',
            })}
          </Text>
        )}
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  messageText: {
    fontSize: 15,
    color: '#111',
    lineHeight: 20,
  },

  timestamp: {
    fontSize: 10,
    color: 'black',
    textAlign: 'right',
    marginTop: 4,
  },
  messageImage: {
    width: 180,
    height: 180,
    borderRadius: 12,
    marginBottom: 6,
  },
  imageOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.95)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  fullscreenImage: {
    width: '90%',
    height: '80%',
  },
  messageRow: {
    flexDirection: 'row',
    marginBottom: 10,
    marginHorizontal: 12,
    alignItems: 'flex-end',
    maxWidth: '90%',
  },

  messageRowOwn: {
    alignSelf: 'flex-end',
    flexDirection: 'row-reverse',
  },

  messageRowOther: {
    alignSelf: 'flex-start',
  },

  avatar: {
    width: 30,
    height: 30,
    borderRadius: 15,
    marginHorizontal: 8,
    backgroundColor: '#ccc',
  },

  bubble: {
    // padding: 10,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 18,
    backgroundColor: '#F4EAEA',
    maxWidth: '100%',
    minWidth: 100,
  },
  bubbleOwn: {
    backgroundColor: '#C85D7C', // WhatsApp green-ish
    borderTopLeftRadius: 18,
    borderTopRightRadius: 18,
    borderBottomLeftRadius: 18,
    borderBottomRightRadius: 4, // tail
  },

  bubbleOther: {
    backgroundColor: '#F4EAEA',
    borderTopLeftRadius: 18,
    borderTopRightRadius: 18,
    borderBottomRightRadius: 18,
    borderBottomLeftRadius: 4, // tail
    borderWidth: 0.5,
    borderColor: '#ccc',
  },
});

export default MessageBubble;
