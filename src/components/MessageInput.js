import React, {useState, useContext, useCallback} from 'react';
import {
  View,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  Text,
  ActivityIndicator,
  I18nManager,
} from 'react-native';
import {UserContext} from '../context/UserContext';
import {sendMessage} from '../utils/chatService';
import {launchImageLibrary} from 'react-native-image-picker';
import {uploadFile} from '../utils/storage';
import {useTranslation} from 'react-i18next';
import {getFlexDirection, getTextStyle} from '../utils/locale';
const MessageInput = ({chatId}) => {
  const {user} = useContext(UserContext);
  const [text, setText] = useState('');
  const [uploading, setUploading] = useState(false);
  const {t} = useTranslation();
  const handleSend = useCallback(async () => {
    if (!text.trim() || uploading) return;

    try {
      await sendMessage({
        chatId,
        senderId: user.id,
        text,
        type: 'text',
        profileImage: user.profileImage,
      });
      setText('');
    } catch (error) {
      console.error('❌ Failed to send message:', error);
    }
  }, [text, uploading, user, chatId]);

  const handleImagePick = useCallback(async () => {
    const result = await launchImageLibrary({mediaType: 'photo'});
    if (result?.assets?.length) {
      const uri = result.assets[0].uri;
      setUploading(true);
      try {
        const imageUrl = await uploadFile(
          `chat_images/${chatId}/${Date.now()}.jpg`,
          uri,
        );
        await sendMessage({
          chatId,
          senderId: user.id,
          imageUrl,
          type: 'image',
          profileImage: user.profileImage,
        });
      } catch (e) {
        console.error('❌ Failed to send image:', e);
      } finally {
        setUploading(false);
      }
    }
  }, [chatId, user]);

  return (
    <View style={styles.inputContainer}>
      <TouchableOpacity onPress={handleImagePick} disabled={uploading}>
        <Text style={styles.icon}>📷</Text>
      </TouchableOpacity>
      <TextInput
        style={[styles.input, getTextStyle()]}
        value={text}
        onChangeText={setText}
        placeholder={t('messageInput.type_a_message')}
        editable={!uploading}
        placeholderTextColor="#999"
      />
      {uploading ? (
        <ActivityIndicator
          size="small"
          color="#C85D7C"
          style={styles.spinner}
        />
      ) : (
        <TouchableOpacity onPress={handleSend} disabled={!text.trim()}>
          <Text
            style={[styles.sendButton, I18nManager.isRTL ? styles.RTL : null]}>
            ➤
          </Text>
        </TouchableOpacity>
      )}
    </View>
  );
};

export default MessageInput;

const styles = StyleSheet.create({
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F4EAEA',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 30,
    marginHorizontal: 12,
    marginBottom: 12,
  },
  input: {
    flex: 1,
    paddingHorizontal: 10,
    fontSize: 16,
    color: 'black',
    tintColor: 'black',
  },
  icon: {
    fontSize: 22,
    marginEnd: 10,
  },
  sendButton: {
    fontSize: 20,
    color: '#C85D7C',
    marginStart: 10,
    fontWeight: 'bold',
  },
  spinner: {
    marginStart: 10,
  },
  RTL: {
    transform: [{scaleX: -1}],
  },
});
