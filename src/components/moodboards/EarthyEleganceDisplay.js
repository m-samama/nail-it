import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  Dimensions,
  TouchableOpacity,
} from 'react-native';
import shoppingBag from '../../assets/icons/shoppingBag.png';
const CARD_WIDTH = 360;
const CARD_HEIGHT = CARD_WIDTH * 1.5;
const screenHeight = Dimensions.get('window').height;
const reservedBottomSpace = 180;
const availableHeight = screenHeight - reservedBottomSpace;

const scale = Math.min(1, availableHeight / CARD_HEIGHT);
const scaledWidth = CARD_WIDTH * scale;
const scaledHeight = CARD_HEIGHT * scale;
const COLUMN_WIDTH = (CARD_WIDTH - 30) / 2;

const EarthyEleganceDisplay = ({moodboard, onImagePress}) => {
  const images = moodboard.images || [];
  const layout = moodboard.layout || [];
  const colors = moodboard.colors || [];
  const title = moodboard.title || '';
  console.log(images);
  const renderImage = index => {
    const coords = layout[index];
    const image = images[index];

    // Safe-check
    if (!coords || !image) return null;

    const uri = typeof image === 'string' ? image : image?.uri;
    if (!uri) return null;

    return (
      <TouchableOpacity
        key={index}
        activeOpacity={0.9}
        onPress={() => onImagePress?.(index)}
        style={{
          position: 'absolute',
          top: coords.y * scale,
          left: coords.x * scale,
          width: coords.width * scale,
          height: coords.height * scale,
          borderRadius: 12,
        }}>
        <Image
          source={{uri}}
          style={{
            width: '100%',
            height: '100%',
            borderRadius: 12,
          }}
        />
      </TouchableOpacity>
    );
  };

  const renderDot = (color, style) => (
    <View style={[styles.dotContainer, style]}>
      <View style={[styles.dot, {backgroundColor: color || '#BDBDBD'}]} />
    </View>
  );

  return (
    <View style={[styles.card, {width: scaledWidth, height: scaledHeight}]}>
      {/* Title */}
      <View style={[styles.textBlock, {width: COLUMN_WIDTH * scale}]}>
        <Text style={[styles.titleText, {fontSize: 24 * scale}]}>{title}</Text>
      </View>

      {/* Dots */}
      {renderDot(colors[0], styles.dotBelowTitle)}
      {renderDot(colors[1], styles.dotBelowTopLeft)}
      {renderDot(colors[2], styles.dotLeftOfTopRight)}
      {renderDot(colors[3], styles.dotBetweenBottom)}

      {/* Images */}
      {[0, 1, 2, 3, 4].map(renderImage)}
    </View>
  );
};

export default EarthyEleganceDisplay;

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#F5F1EC',
    borderRadius: 16,
    overflow: 'hidden',
    alignSelf: 'center',
  },
  textBlock: {
    position: 'absolute',
    top: 10 * scale,
    right: 0,
    zIndex: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleText: {
    color: '#444',
    fontFamily: 'GreatVibes-Regular',
  },
  dotContainer: {
    position: 'absolute',
    width: 24 * scale,
    height: 24 * scale,
    borderRadius: 19 * scale,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
    zIndex: 20,
  },
  dot: {
    width: 22 * scale,
    height: 22 * scale,
    borderRadius: 14 * scale,
    borderWidth: 1,
    borderColor: '#fff',
  },
  dotBelowTitle: {
    top: 0,
    right: '50%',
    transform: [{translateX: 12 * scale}],
  },
  dotBelowTopLeft: {
    top: COLUMN_WIDTH * scale + 3,
    right: '50%',
    transform: [{translateX: 12 * scale}],
  },
  dotLeftOfTopRight: {
    top: COLUMN_WIDTH * scale + 178 * scale,
    right: '50%',
    transform: [{translateX: 12 * scale}],
  },
  dotBetweenBottom: {
    top: COLUMN_WIDTH * scale + 330 * scale,
    right: '50%',
    transform: [{translateX: 12 * scale}],
  },
});
