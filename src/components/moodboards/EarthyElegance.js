// EarthyEleganceEditor.jsx - Fully functional with image upload, modal color picker, and save readiness

import React from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Modal,
  Image,
} from 'react-native';
import {launchImageLibrary} from 'react-native-image-picker';
import ColorPicker from 'react-native-wheel-color-picker';
import galleryAdd from '../../assets/icons/galleryAdd2.png';
import AppIcon from '../AppIcon';
const CARD_WIDTH = 360;
const COLUMN_WIDTH = (CARD_WIDTH - 30) / 2;

const EarthyEleganceEditor = ({
  images = [],
  setImages,
  title,
  setTitle,
  colors = [],
  setColors,
  colorPickerIndex,
  setColorPickerIndex,
}) => {
  const placeholders = [
    'Accessories',
    'Nails',
    'Clothes',
    'Shoes',
    'Accessories',
  ];

  const pickImage = index => {
    launchImageLibrary({mediaType: 'photo'}, response => {
      if (!response.didCancel && response.assets) {
        const newImages = [...images];
        newImages[index] = response.assets[0].uri;
        setImages(newImages);
      }
    });
  };

  const openColorPicker = index => {
    setColorPickerIndex(index);
  };

  const displayImage = (index, style = {}) => {
    const hasImage = !!images[index];
    const label = placeholders[index];

    return (
      <TouchableOpacity
        onPress={() => pickImage(index)}
        style={[styles.imageWrapper, style, styles.addContainer]}
        activeOpacity={0.9}>
        {hasImage ? (
          <Image source={{uri: images[index]}} style={styles.image} />
        ) : (
          <>
            <Text style={styles.placeholderText}>{label}</Text>
            <AppIcon
              iconSource={galleryAdd}
              color={'black'}
              size={50}
              style={styles.placeholderIcon}
            />
          </>
        )}
      </TouchableOpacity>
    );
  };
  const displayDot = (index, style = {}) => {
    const color = colors[index] || '#BDBDBD';
    return (
      <TouchableOpacity
        onPress={() => openColorPicker(index)}
        style={[styles.dotContainer, style]}
        activeOpacity={0.8}>
        <View style={[styles.dot, {backgroundColor: color}]} />
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.cardContainer}>
      <View style={styles.card}>
        <View style={styles.absoluteFill}>
          <View style={styles.textBlock}>
            <TextInput
              value={title}
              onChangeText={setTitle}
              maxLength={12}
              placeholder="Mood Board"
              placeholderTextColor="#aaa"
              style={styles.subtitleInput}
            />
          </View>
          {displayDot(0, styles.dotBelowTitle)}
          {displayImage(0, styles.imgTopLeft)}
          {displayDot(1, styles.dotBelowTopLeft)}
          {displayImage(1, styles.imgTopRightTall)}
          {displayImage(2, styles.imgMiddleLeft)}
          {displayImage(3, styles.imgBottomLeft)}
          {displayDot(2, styles.dotLeftOfTopRight)}
          {displayImage(4, styles.imgBottomRight)}
          {displayDot(3, styles.dotBetweenBottom)}
        </View>
      </View>

      {/* Color Picker Modal */}
      <Modal
        transparent
        animationType="fade"
        visible={colorPickerIndex !== null}
        onRequestClose={() => setColorPickerIndex(null)}>
        <View style={styles.modalOverlay}>
          <ColorPicker
            color={colors[colorPickerIndex] || '#BDBDBD'}
            swatches={false}
            onColorChangeComplete={color => {
              const updated = [...colors];
              updated[colorPickerIndex] = color;
              setColors(updated);
            }}
            thumbSize={30}
            sliderSize={30}
            noSnap
            row={false}
            style={styles.picker}
          />
          <TouchableOpacity
            onPress={() => setColorPickerIndex(null)}
            style={styles.modalButton}>
            <Text style={{color: '#fff', fontWeight: 'bold'}}>Done</Text>
          </TouchableOpacity>
        </View>
      </Modal>
    </View>
  );
};

export default EarthyEleganceEditor;

const styles = StyleSheet.create({
  cardContainer: {
    width: CARD_WIDTH,
    alignSelf: 'center',
  },
  card: {
    width: CARD_WIDTH,
    height: CARD_WIDTH * 1.5,
    backgroundColor: '#F5F1EC',
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOpacity: 0.3,
    shadowRadius: 7,
    elevation: 5,
  },
  absoluteFill: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
  },
  textBlock: {
    position: 'absolute',
    top: 10,
    right: 0,
    width: COLUMN_WIDTH,
    zIndex: 10,
    alignItems: 'flex-end',
  },
  subtitleInput: {
    fontSize: 22,
    fontWeight: '600',
    fontStyle: 'italic',
    color: '#444',
    padding: 0,
    marginTop: 2,
    borderBottomWidth: 1,
    borderColor: '#F5F1EC',
    width: '100%',
    textAlign: 'left',
    backgroundColor: '#F5F1EC',
    borderRadius: 6,
    paddingHorizontal: 6,
    fontFamily: 'GreatVibes-Regular',
  },
  imageWrapper: {
    overflow: 'hidden',
    borderRadius: 12,
    backgroundColor: '#ccc',
  },
  image: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  imgTopLeft: {
    position: 'absolute',
    top: 10,
    left: 10,
    width: COLUMN_WIDTH,
    height: COLUMN_WIDTH,
  },
  imgTopRightTall: {
    position: 'absolute',
    top: 70,
    right: 10,
    width: COLUMN_WIDTH,
    height: COLUMN_WIDTH * 1.7,
  },
  imgMiddleLeft: {
    position: 'absolute',
    top: COLUMN_WIDTH + 20,
    left: 10,
    width: COLUMN_WIDTH,
    height: COLUMN_WIDTH,
  },
  imgBottomLeft: {
    position: 'absolute',
    bottom: 30,
    left: 10,
    width: COLUMN_WIDTH,
    height: COLUMN_WIDTH * 0.9,
  },
  imgBottomRight: {
    position: 'absolute',
    bottom: 30,
    right: 10,
    width: COLUMN_WIDTH,
    height: COLUMN_WIDTH * 0.9,
  },
  dotContainer: {
    position: 'absolute',
    width: 38,
    height: 38,
    borderRadius: 19,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
    zIndex: 20,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 4,
    shadowOffset: {width: 0, height: 2},
  },
  dot: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#fff',
  },
  dotBelowTitle: {
    top: 35,
    right: 5,
  },
  dotBelowTopLeft: {
    top: COLUMN_WIDTH + 5,
    left: COLUMN_WIDTH / 2 - 18,
  },
  dotLeftOfTopRight: {
    top: 260,
    right: COLUMN_WIDTH - 5,
  },
  dotBetweenBottom: {
    bottom: 300 + (COLUMN_WIDTH * 0.9) / 2 - 18,
    left: CARD_WIDTH / 2 - 18,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  picker: {
    height: 260,
    width: CARD_WIDTH - 60,
    backgroundColor: 'transparent',
  },
  modalButton: {
    marginTop: 15,
    backgroundColor: '#000',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 8,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 50,
  },
  placeholderText: {fontSize: 20},
  placeholderIcon: {
    justifyContent: 'center',
    alignItems: 'center',
    textAlign: 'center',
  },
  addContainer: {
    flexDirection: 'column-reverse',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
