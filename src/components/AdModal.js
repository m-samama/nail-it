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
      <View style={styles.modalContent}>
        <TouchableOpacity style={{width: '100%'}} onPress={handlePress}>
          <Image
            source={{uri: ad.adImage}}
            style={styles.modalImage}
            resizeMode="contain"
          />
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
    left: 100,
    right: 0,
    backgroundColor: 'transparent',
    justifyContent: 'center',
    alignItems: 'flex-start',
    paddingTop: 80,
    paddingRight: 10,
    zIndex: 999,
  },
  modalContent: {
    width: 100,
    height: 100,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowOffset: {width: 0, height: 4},
    shadowRadius: 6,
    elevation: 10,
  },
  modalImage: {
    width: '100%',
    height: 80,
    borderRadius: 8,
    marginBottom: 12,
  },
});
