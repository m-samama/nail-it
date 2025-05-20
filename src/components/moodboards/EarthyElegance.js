// EarthyEleganceEditor.jsx - Pixel-perfect interactive editor

import React from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
  TextInput,
} from 'react-native';

const {width} = Dimensions.get('window');
const BOARD_WIDTH = width - 40;
const GAP = 10;
const COLUMN_WIDTH = (BOARD_WIDTH - GAP) / 2;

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
      <TouchableOpacity onPress={() => onPickImage(index)}>
        <Image source={source} style={[styles.image, style]} />
      </TouchableOpacity>
    );
  };

  const displayDot = (index, style) => {
    if (!colors[index]) return null;
    return (
      <TouchableOpacity
        onPress={() => onPickColor(index)}
        onLongPress={() => onRemoveColor(index)}
        style={[styles.dot, style, {backgroundColor: colors[index]}]}>
        <View style={styles.dotOutline} />
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      {/* Title + top-right dot */}
      <View style={styles.headerContainer}>
        <View style={styles.titleBlock}>
          <Text style={styles.title}>MOOD BOARD</Text>
          <TextInput
            placeholder="Inspiration"
            placeholderTextColor="#aaa"
            value={title}
            onChangeText={setTitle}
            style={styles.subtitleInput}
          />
        </View>
        {displayDot(0, styles.topRightDot)}
      </View>

      <View style={styles.gridWrapper}>
        {/* LEFT COLUMN */}
        <View style={styles.column}>
          {displayImage(0)}
          {displayDot(1, styles.dot1)}

          {displayImage(2)}
          {displayDot(2, styles.dot2)}

          {displayImage(3)}
          {displayDot(3, styles.dot3)}
        </View>

        {/* RIGHT COLUMN */}
        <View style={styles.column}>
          {displayImage(1, {height: COLUMN_WIDTH * 1.3})}
          {displayImage(4, {height: COLUMN_WIDTH * 0.85})}
        </View>
      </View>
    </View>
  );
};

export default EarthyEleganceEditor;

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#F5F1EC',
    padding: 20,
    borderRadius: 16,
    width: BOARD_WIDTH,
    alignSelf: 'center',
  },
  headerContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 10,
  },
  titleBlock: {
    alignItems: 'flex-end',
    flex: 1,
  },
  title: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#222',
  },
  subtitleInput: {
    fontSize: 20,
    fontStyle: 'italic',
    color: '#444',
    width: '100%',
    textAlign: 'right',
    padding: 0,
    borderBottomWidth: 1,
    borderColor: '#ccc',
  },
  gridWrapper: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: GAP,
  },
  column: {
    flexDirection: 'column',
    gap: GAP,
  },
  image: {
    width: COLUMN_WIDTH,
    height: COLUMN_WIDTH,
    borderRadius: 12,
    resizeMode: 'cover',
    backgroundColor: '#ccc',
  },
  dot: {
    position: 'absolute',
    width: 26,
    height: 26,
    borderRadius: 13,
    zIndex: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  dotOutline: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: 'white',
    position: 'absolute',
  },
  topRightDot: {
    top: -6,
    right: -6,
  },
  dot1: {
    top: COLUMN_WIDTH * 0.5 + 20,
    left: -12,
  },
  dot2: {
    top: COLUMN_WIDTH * 2 + 30,
    left: -12,
  },
  dot3: {
    top: COLUMN_WIDTH * 3.55 + 30,
    left: -12,
  },
});
