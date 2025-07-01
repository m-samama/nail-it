import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  Dimensions,
  TouchableOpacity,
} from 'react-native';
import shoppingBag from '../../assets/icons/shoppingBag3.png';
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

  const renderDotOrAd = (index, coords) => {
    if (!coords) return null;

    const hasAd = moodboard.adUrls?.[index];
    const color = colors[index] || '#BDBDBD';

    if (hasAd) {
      // CRM-style shopping icon
      const iconSize = 28 * scale;
      const bagSize = 18 * scale;

      return (
        <View
          key={`ad-${index}`}
          style={{
            position: 'absolute',
            top: coords.y * scale + coords.height * scale - iconSize,
            left: coords.x * scale + coords.width * scale - iconSize,
            width: iconSize,
            height: iconSize,
            borderRadius: iconSize / 2,
            backgroundColor: '#fff',
            zIndex: 10,
            alignItems: 'center',
            justifyContent: 'center',
            shadowColor: '#000',
            shadowOffset: {width: 0, height: 2},
            shadowOpacity: 0.15,
            shadowRadius: 4,
            elevation: 3,
          }}>
          <View
            style={{
              width: bagSize,
              height: bagSize,
              backgroundColor: 'black',
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: bagSize / 2,
              padding: 2,
            }}>
            <Image
              source={shoppingBag}
              style={{
                width: bagSize - 4,
                height: bagSize - 4,
                resizeMode: 'contain',
                tintColor: 'white',
              }}
            />
          </View>
        </View>
      );
    } else {
      // Original dot style, centered bottom right
      const dotSize = 22;
      return (
        <View
          key={`dot-${index}`}
          style={{
            position: 'absolute',
            top: coords.y * scale + coords.height * scale - dotSize,
            left: coords.x * scale + coords.width * scale - dotSize,
            width: 24, // matches dotContainer size
            height: 24,
            borderRadius: 12,
            justifyContent: 'center',
            alignItems: 'center',
            backgroundColor: '#fff',
            zIndex: 10,
            // shadowColor: '#000',
            // shadowOffset: {width: 0, height: 2},
            // shadowOpacity: 0.15,
            // shadowRadius: 4,
            // elevation: 3,
          }}>
          <View
            style={{
              width: 22,
              height: 22,
              borderRadius: 14,
              backgroundColor: color,
              borderWidth: 1,
              borderColor: '#fff',
            }}
          />
        </View>
      );
    }
  };

  return (
    <View style={[styles.card, {width: scaledWidth, height: scaledHeight}]}>
      {/* Title */}
      <View style={[styles.textBlock, {width: COLUMN_WIDTH * scale}]}>
        <Text style={[styles.titleText, {fontSize: 24 * scale}]}>{title}</Text>
      </View>

      {[0, 1, 2, 3, 4].map(index => {
        const coords = layout[index];
        return (
          <React.Fragment key={index}>
            {renderImage(index)}
            {renderDotOrAd(index, coords)}
          </React.Fragment>
        );
      })}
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
