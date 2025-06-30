import React, {useState, useEffect} from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Modal,
  Image,
  Linking,
} from 'react-native';
import {launchImageLibrary} from 'react-native-image-picker';
import ColorPicker from 'react-native-wheel-color-picker';
import galleryAdd from '../../assets/icons/galleryAdd2.png';
import editIcon from '../../assets/icons/editIcon.png';
import AppIcon from '../AppIcon';
import ImageSourceModal from '../ImageSourceModal';
import shoppingBag from '../../assets/icons/shoppingBag.png';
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
  error,
  setLayoutData, // new
}) => {
  const placeholders = [
    'Accessories',
    'Nails',
    'Clothes',
    'Shoes',
    'Accessories',
  ];
  const [activeImageIndex, setActiveImageIndex] = useState(null);
  const [showSourceModal, setShowSourceModal] = useState(false);
  const [layout, setLayout] = useState({});
  useEffect(() => {
    if (setLayoutData) {
      setLayoutData(layout);
    }
  }, [layout]);

  const handleLayout = index => event => {
    const {x, y, width, height} = event.nativeEvent.layout;
    setLayout(prev => ({...prev, [index]: {x, y, width, height}}));
  };

  const pickImage = index => {
    launchImageLibrary({mediaType: 'photo'}, response => {
      if (!response.didCancel && response.assets) {
        const newImages = [...images];
        newImages[index] = {uri: response.assets[0].uri};
        setImages(newImages);
      }
    });
  };

  const openColorPicker = index => {
    setColorPickerIndex(index);
  };

  const displayImage = (index, style = {}) => {
    const hasImage = !!images[index]?.uri;
    const label = placeholders[index];

    return (
      <TouchableOpacity
        onPress={() => {
          if (index === 1) {
            // Only nails image (index 1) gets source modal
            setActiveImageIndex(index);
            setShowSourceModal(true);
          } else {
            pickImage(index);
          }
        }}
        onLayout={handleLayout(index)}
        style={[
          styles.imageWrapper,
          style,
          styles.addContainer,
          !hasImage && error?.includes('images') && styles.inputError,
        ]}
        activeOpacity={0.9}>
        {hasImage ? (
          <Image source={{uri: images[index].uri}} style={styles.image} />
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

  const displayAdIcon = (index, style = {}) => {
    const url = adUrls?.[index];

    if (!url) return null;

    return (
      <TouchableOpacity
        onPress={() => Linking.openURL(url)}
        style={[styles.shoppingBagContainer, style]}
        activeOpacity={0.8}>
        <Image source={shoppingBag} style={styles.shoppingBagIcon} />
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.cardContainer}>
      <View style={styles.card}>
        <View style={styles.absoluteFill}>
          <View style={styles.textBlock}>
            <View
              style={[
                styles.titleInputWrapper,
                !title.trim() &&
                  error?.includes('title') &&
                  styles.underlineError,
              ]}>
              <View
                style={[styles.iconWrapper, title.length > 0 && {opacity: 0}]}>
                <AppIcon iconSource={editIcon} size={22} color="#aaa" />
              </View>
              <TextInput
                value={title}
                onChangeText={setTitle}
                maxLength={15}
                placeholder="Title"
                placeholderTextColor="#aaa"
                style={[styles.subtitleInput]}
              />
            </View>
          </View>

          {displayImage(0, styles.imgTopLeft)}
          {displayAdIcon(0)}

          {displayImage(1, styles.imgTopRightTall)}
          {displayAdIcon(1)}

          {displayImage(2, styles.imgMiddleLeft)}
          {displayAdIcon(2)}

          {displayImage(3, styles.imgBottomLeft)}
          {displayAdIcon(3)}

          {displayImage(4, styles.imgBottomRight)}
          {displayAdIcon(4)}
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
            color={
              colorPickerIndex !== null && colors[colorPickerIndex]
                ? colors[colorPickerIndex]
                : '#BDBDBD'
            }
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
      <ImageSourceModal
        visible={showSourceModal}
        onClose={() => setShowSourceModal(false)}
        onSelect={uri => {
          const updated = [...images];
          updated[activeImageIndex] = {uri};
          setImages(updated);
          setShowSourceModal(false);
        }}
      />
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
    alignItems: 'center',
    justifyContent: 'center',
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
    width: 24,
    height: 24,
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
    width: 22,
    height: 22,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#fff',
  },
  dotBelowTitle: {
    top: 0,
    right: '50%',
    transform: [{translateX: 12}],
  },
  dotBelowTopLeft: {
    top: COLUMN_WIDTH + 3,
    right: '50%',
    transform: [{translateX: 12}],
  },
  dotLeftOfTopRight: {
    top: COLUMN_WIDTH + 178,
    right: '50%',
    transform: [{translateX: 12}],
  },
  dotBetweenBottom: {
    top: COLUMN_WIDTH + 330,
    right: '50%',
    transform: [{translateX: 12}],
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
  placeholderText: {
    fontSize: 20,
  },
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
  titleInputWrapper: {
    width: '100%',
    backgroundColor: '#F5F1EC',
    borderRadius: 6,
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconWrapper: {
    width: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 6,
  },
  subtitleInput: {
    flex: 1,
    fontSize: 22,
    color: '#444',
    fontFamily: 'GreatVibes-Regular',
    paddingHorizontal: 1,
  },
  inputError: {
    borderWidth: 1,
    borderColor: 'red',
    borderRadius: 12,
  },
  underlineError: {
    borderBottomWidth: 1,
    borderBottomColor: 'red',
  },
  shoppingBagContainer: {
    position: 'absolute',
    bottom: 6,
    right: 6,
    width: 28,
    height: 28,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 14,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 3,
    shadowOffset: {width: 0, height: 1},
    elevation: 3,
    zIndex: 20,
  },
  shoppingBagIcon: {
    width: 18,
    height: 18,
    resizeMode: 'contain',
  },
});
