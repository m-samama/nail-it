import React from 'react';
import {View, Text, StyleSheet, Image} from 'react-native';

const MessageBubble = ({message, isOwn}) => {
  const bubbleStyle = isOwn ? styles.ownBubble : styles.otherBubble;
  const textStyle = isOwn ? styles.ownText : styles.otherText;

  return (
    <View style={[styles.bubbleWrapper, isOwn ? {alignSelf: 'flex-end'} : {}]}>
      <View style={[styles.bubble, bubbleStyle]}>
        {message.type === 'image' ? (
          <Image source={{uri: message.imageUrl}} style={styles.image} />
        ) : (
          <Text style={textStyle}>{message.text || message.emoji}</Text>
        )}
      </View>
    </View>
  );
};

export default MessageBubble;

const styles = StyleSheet.create({
  bubbleWrapper: {
    marginVertical: 4,
    maxWidth: '75%',
  },
  bubble: {
    padding: 10,
    borderRadius: 10,
  },
  ownBubble: {
    backgroundColor: '#DCF8C6',
    alignSelf: 'flex-end',
  },
  otherBubble: {
    backgroundColor: '#E4E6EB',
    alignSelf: 'flex-start',
  },
  ownText: {
    color: '#000',
  },
  otherText: {
    color: '#000',
  },
  image: {
    width: 200,
    height: 200,
    borderRadius: 8,
  },
});
