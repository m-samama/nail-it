import React, {useState, useContext} from 'react';
import {View, TextInput, Button, StyleSheet} from 'react-native';
import {UserContext} from '../context/UserContext';
import {sendMessage} from '../utils/chatService';
import {launchImageLibrary} from 'react-native-image-picker';
import {uploadFile} from '../utils/storage'; // uses uploadFile(path, uri)

const MessageInput = ({chatId}) => {
  const {user} = useContext(UserContext);
  const [text, setText] = useState('');

  const handleSend = async () => {
    if (!text.trim()) return;

    await sendMessage({
      chatId,
      senderId: user._user.uid,
      text,
      type: 'text',
    });
    setText('');
  };

  const handleImagePick = async () => {
    const result = await launchImageLibrary({mediaType: 'photo'});
    if (result?.assets?.length) {
      const uri = result.assets[0].uri;
      const imageUrl = await uploadFile(
        `chat_images/${chatId}/${Date.now()}.jpg`,
        uri,
      );
      await sendMessage({
        chatId,
        senderId: user._user.uid,
        imageUrl,
        type: 'image',
      });
    }
  };

  return (
    <View style={styles.inputContainer}>
      <TextInput
        style={styles.input}
        placeholder="Message..."
        value={text}
        onChangeText={setText}
      />
      <Button title="Send" onPress={handleSend} />
      <Button title="📷" onPress={handleImagePick} />
    </View>
  );
};

export default MessageInput;

const styles = StyleSheet.create({
  inputContainer: {
    flexDirection: 'row',
    padding: 10,
    borderTopWidth: 1,
    borderColor: '#ddd',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginRight: 8,
  },
});
