import React from 'react';
import {
  Pressable,
  View,
  Image,
  TouchableOpacity,
  StyleSheet,
  Linking,
  Text,
} from 'react-native';

const AdModal = ({visible, ad, onClose, overlayStyle}) => {
  if (!visible || !ad) return null;

  const handlePress = () => {
    onClose();
    if (ad.adUrl) Linking.openURL(ad.adUrl);
  };

  return (
    <Pressable style={[styles.modalOverlay, overlayStyle]} onPress={onClose}>
      <View style={styles.modalContent}>
        <TouchableOpacity style={styles.fakeGlowWrapper} onPress={handlePress}>
          <View style={styles.absoluteGlow}>
            <Text style={styles.fakeGlowText}>⬛</Text>
          </View>

          <Image
            source={{uri: ad.adImage}}
            style={styles.modalImage}
            resizeMode="cover"
          />

          <Text style={styles.adText}>I WANT IT ☝🏾</Text>
        </TouchableOpacity>
      </View>
    </Pressable>
  );
};

export default AdModal;

const styles = StyleSheet.create({
  modalOverlay: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'transparent',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 999,
  },
  modalContent: {
    alignItems: 'center',
  },
  fakeGlowWrapper: {
    width: 100,
    height: 100,
    alignItems: 'center',
    justifyContent: 'flex-start',
    position: 'relative',
  },

  absoluteGlow: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: 102,
    height: 102,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: -1,
  },

  fakeGlowText: {
    fontSize: 100,
    textShadowColor: '#FF5C8D',
    textShadowOffset: {width: 0, height: 0},
    textShadowRadius: 20,
    color: 'transparent',
  },
  modalImage: {
    width: 100,
    height: 100,
    borderRadius: 18,
    zIndex: 1,
  },
  adText: {
    marginTop: 6,
    fontSize: 14,
    fontWeight: 'bold',
    color: '#C85D7C',
    textShadowColor: '#C85D7C',
    textShadowOffset: {width: 0, height: 0},
    textShadowRadius: 8,
  },
});
