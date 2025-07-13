// components/AdModal.js
import React from 'react';
import {
  Modal,
  Pressable,
  View,
  Image,
  TouchableOpacity,
  StyleSheet,
  Linking,
} from 'react-native';

const AdModal = ({visible, ad, onClose, overlayStyle}) => {
  if (!visible || !ad) return null;

  const handlePress = () => {
    onClose();
    if (ad.adUrl) Linking.openURL(ad.adUrl);
  };

  return (
    <Pressable style={[styles.modalOverlay, overlayStyle]} onPress={onClose}>
      <TouchableOpacity style={styles.glowBox} onPress={handlePress}>
        <Image
          source={{uri: ad.adImage}}
          style={styles.modalImage}
          resizeMode="cover"
        />
      </TouchableOpacity>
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
  glowBox: {
    borderWidth: 2,
    borderColor: '#C85D7C',
    borderRadius: 20,
    padding: 4,
    shadowColor: '#C85D7C',
    shadowOpacity: 1,
    shadowOffset: {width: 0, height: 0},
    shadowRadius: 20,
    elevation: 20,
    backgroundColor: 'rgba(200, 93, 124, 0.2)',
  },
  modalImage: {
    width: 300,
    height: 300,
    borderRadius: 16,
  },
});
