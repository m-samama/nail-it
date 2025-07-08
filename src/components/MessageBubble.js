import React, {useContext, useCallback} from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  Alert,
  TouchableOpacity,
} from 'react-native';
import {UserContext} from '../context/UserContext';
import {deleteMessage} from '../utils/chatService';
import {useTranslation} from 'react-i18next';
import {getTextStyle} from '../utils/locale';
import {useNavigation} from '@react-navigation/native';
const MessageBubble = ({
  message,
  isOwn,
  chatId,
  isGroup,
  adminId,
  onImagePress,
}) => {
  const {user} = useContext(UserContext);
  const {t} = useTranslation();
  const navigation = useNavigation();
  const currentUserId = user.id;

  const canDelete =
    message.senderId === currentUserId ||
    (isGroup && adminId === currentUserId);

  const confirmDelete = useCallback(() => {
    Alert.alert(
      t('messageBubble.delete_message'),
      t('messageBubble.are_you_sure'),
      [
        {text: t('messageBubble.cancel'), style: 'cancel'},
        {
          text: t('messageBubble.delete'),
          style: 'destructive',
          onPress: () => deleteMessage(chatId, message.id),
        },
      ],
    );
  }, [chatId, message.id]);

  return (
    <View
      style={[
        styles.messageRow,
        isOwn ? styles.messageRowOwn : styles.messageRowOther,
      ]}>
      {message.type === 'design' ? (
        <TouchableOpacity
          onPress={() =>
            navigation.navigate('SingleDesign', {
              designId: message.designId,
            })
          }>
          <Image
            source={{
              uri: message.imageUrl || 'https://via.placeholder.com/180',
            }}
            style={styles.messageImage}
          />
          <Text
            style={[
              styles.messageText,
              getTextStyle(),
              isOwn && {color: '#fff'},
            ]}>
            {t('messageBubble.shared_a_design')}
          </Text>
        </TouchableOpacity>
      ) : (
        <>
          {message.imageUrl && onImagePress && (
            <TouchableOpacity onPress={() => onImagePress(message.imageUrl)}>
              <Image
                source={{uri: message.imageUrl}}
                style={styles.messageImage}
              />
            </TouchableOpacity>
          )}

          {!!message.text && (
            <Text
              style={[
                styles.messageText,
                getTextStyle(),
                isOwn && {color: '#fff'},
              ]}>
              {message.text}
            </Text>
          )}
        </>
      )}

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
          <Text
            style={[
              styles.messageText,
              getTextStyle(),
              isOwn && {color: '#fff'},
            ]}>
            {message.text}
          </Text>
        )}

        {message.timestamp && (
          <Text style={[styles.timestamp, getTextStyle()]}>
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
    textAlign: 'end',
    marginTop: 4,
  },
  messageImage: {
    width: 180,
    height: 180,
    borderRadius: 12,
    marginBottom: 6,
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
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 18,
    backgroundColor: '#F4EAEA',
    maxWidth: '100%',
    minWidth: 100,
  },
  bubbleOwn: {
    backgroundColor: '#C85D7C',
    borderTopLeftRadius: 18,
    borderTopRightRadius: 18,
    borderBottomLeftRadius: 18,
    borderBottomRightRadius: 4,
  },
  bubbleOther: {
    backgroundColor: '#F4EAEA',
    borderTopLeftRadius: 18,
    borderTopRightRadius: 18,
    borderBottomRightRadius: 18,
    borderBottomLeftRadius: 4,
    borderWidth: 0.5,
    borderColor: '#ccc',
  },
  designPreview: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  designImage: {
    width: 60,
    height: 60,
    borderRadius: 8,
    marginRight: 10,
  },
  designText: {
    flexShrink: 1,
  },
  title: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 2,
  },
  creator: {
    fontSize: 12,
    color: '#555',
  },
  likes: {
    fontSize: 11,
    color: '#C85D7C',
  },
});

export default MessageBubble;
