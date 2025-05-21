// EarthyEleganceEditor.jsx - Final pixel-perfect layout using absolute positioning

import React from 'react';
import {
  View,
  Text,
  Image,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
} from 'react-native';

const {width} = Dimensions.get('window');
const CARD_WIDTH = width - 40;
const COLUMN_WIDTH = (CARD_WIDTH - 20) / 2;

const EarthyEleganceEditor = ({
  images = [],
  onPickImage,
  title,
  setTitle,
  colors = [],
  onPickColor,
  onRemoveColor,
}) => {
  const placeholders = [
    {uri: 'https://i.imgur.com/XmMCZfj.jpg'}, // top
    {uri: 'https://i.imgur.com/OSFcoMu.jpg'}, // nails
    {uri: 'https://i.imgur.com/Cw5ae5T.jpg'}, // skirt
    {uri: 'https://i.imgur.com/suQkIey.jpg'}, // shoes
    {uri: 'https://i.imgur.com/XYCZfBF.jpg'}, // bag
  ];

  const displayImage = (index, style = {}) => {
    const source = images[index] ? {uri: images[index]} : placeholders[index];
    return (
      <TouchableOpacity
        onPress={() => onPickImage(index)}
        style={[styles.imageWrapper, style]}
        activeOpacity={0.9}>
        <Image source={source} style={styles.image} />
      </TouchableOpacity>
    );
  };

  const displayDot = (index, style = {}) => {
    if (!colors[index]) return null;
    return (
      <TouchableOpacity
        onPress={() => onPickColor(index)}
        onLongPress={() => onRemoveColor(index)}
        style={[styles.dotContainer, style]}
        activeOpacity={0.8}>
        <View style={[styles.dot, {backgroundColor: colors[index]}]} />
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.card}>
      <View style={styles.absoluteFill}>
        {/* Editable Subtitle */}
        <View style={styles.textBlock}>
          <Text style={styles.title}>MOOD BOARD</Text>
          <TextInput
            value={title}
            onChangeText={setTitle}
            placeholder="Inspiration"
            placeholderTextColor="#aaa"
            style={styles.subtitleInput}
          />
        </View>

        {displayDot(0, styles.dotTopRight)}

        {displayImage(0, styles.imgTop)}
        {displayDot(1, styles.dotBelowTop)}

        {displayImage(1, styles.imgNails)}
        {displayImage(2, styles.imgSkirt)}
        {displayDot(2, styles.dotBelowSkirt)}

        {displayImage(3, styles.imgShoes)}
        {displayDot(3, styles.dotBelowShoes)}

        {displayImage(4, styles.imgBag)}
      </View>
    </View>
  );
};

export default EarthyEleganceEditor;

const styles = StyleSheet.create({
  card: {
    width: CARD_WIDTH,
    height: CARD_WIDTH * 1.6,
    backgroundColor: '#F5F1EC',
    borderRadius: 16,
    overflow: 'hidden',
  },
  absoluteFill: {
    ...StyleSheet.absoluteFillObject,
    padding: 20,
  },
  textBlock: {
    position: 'absolute',
    top: 0,
    right: 0,
    alignItems: 'flex-end',
  },
  title: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#111',
  },
  subtitleInput: {
    fontSize: 20,
    fontStyle: 'italic',
    color: '#333',
    padding: 0,
    marginTop: 2,
    borderBottomWidth: 1,
    borderColor: '#ccc',
    width: 180,
    textAlign: 'right',
  },
  imageWrapper: {
    overflow: 'hidden',
    borderRadius: 12,
  },
  image: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  imgTop: {
    position: 'absolute',
    top: 40,
    left: 0,
    width: COLUMN_WIDTH,
    height: COLUMN_WIDTH,
  },
  imgNails: {
    position: 'absolute',
    top: 40,
    right: 0,
    width: COLUMN_WIDTH,
    height: COLUMN_WIDTH * 1.3,
  },
  imgSkirt: {
    position: 'absolute',
    top: COLUMN_WIDTH + 50,
    left: 0,
    width: COLUMN_WIDTH,
    height: COLUMN_WIDTH,
  },
  imgShoes: {
    position: 'absolute',
    top: COLUMN_WIDTH * 2 + 60,
    left: 0,
    width: COLUMN_WIDTH,
    height: COLUMN_WIDTH,
  },
  imgBag: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: COLUMN_WIDTH,
    height: COLUMN_WIDTH * 0.85,
  },
  dotContainer: {
    position: 'absolute',
    width: 26,
    height: 26,
    borderRadius: 13,
    justifyContent: 'center',
    alignItems: 'center',
  },
  dot: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 2,
    borderColor: '#fff',
  },
  dotTopRight: {
    top: 5,
    right: -5,
  },
  dotBelowTop: {
    top: COLUMN_WIDTH * 0.9,
    left: COLUMN_WIDTH / 2 - 13,
  },
  dotBelowSkirt: {
    top: COLUMN_WIDTH * 2,
    left: COLUMN_WIDTH / 2 - 13,
  },
  dotBelowShoes: {
    top: COLUMN_WIDTH * 3.1,
    left: COLUMN_WIDTH / 2 - 13,
  },
});
