import React from 'react';
import {
  Pressable,
  View,
  Image,
  TouchableOpacity,
  StyleSheet,
  Linking,
  Text,
  Platform,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import glow from '../assets/images/glow2.png';

const AdModal = ({visible, ad, onClose, overlayStyle}) => {
  if (!visible || !ad) return null;

  const handlePress = () => {
    onClose();
    if (ad.adUrl) Linking.openURL(ad.adUrl);
  };

  return (
    <Pressable style={[styles.modalOverlay, overlayStyle]} onPress={onClose}>
      <View style={styles.modalContent}>
        <TouchableOpacity onPress={handlePress}>
          {Platform.OS === 'android' ? (
            <View style={styles.androidGlowContainer}>
              <View style={styles.glowLayerLarge} />
              <View style={styles.glowLayerMedium} />
              <View style={styles.glowLayerSmall} />
              <Image
                source={{uri: ad.adImage}}
                style={styles.modalImage}
                resizeMode="cover"
              />
            </View>
          ) : (
            <LinearGradient
              colors={['#FF5C8D', '#FF5C8D', '#C85D7C']}
              start={{x: 0.5, y: 0.5}}
              end={{x: 1, y: 1}}
              style={styles.gradientGlow}>
              <Image
                source={{uri: ad.adImage}}
                style={styles.modalImage}
                resizeMode="cover"
              />
            </LinearGradient>
          )}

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

  adText: {
    marginTop: 10,
    fontSize: 14,
    fontWeight: 'bold',
    color: '#C85D7C',
    textShadowColor: '#C85D7C',
    textShadowOffset: {width: 0, height: 0},
    textShadowRadius: 8,
    textAlign: 'center',
  },
  gradientGlow: {
    width: 100,
    height: 100,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',

    // iOS-only
    ...Platform.select({
      ios: {
        shadowColor: '#FF5C8D',
        shadowOffset: {width: 0, height: 0},
        shadowOpacity: 0.9,
        shadowRadius: 20,
      },
    }),
  },
  glowContainer: {
    width: 130,
    height: 130,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },

  glowImage: {
    position: 'absolute',
    width: 130,
    height: 130,
    resizeMode: 'contain',
  },

  modalImage: {
    width: 100,
    height: 100,
    borderRadius: 18,
    zIndex: 1,
  },
  androidGlowContainer: {
    width: 95,
    height: 95,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },

  androidGlowCircle: {
    position: 'absolute',
    width: 105,
    height: 105,
    borderRadius: 20,
    backgroundColor: '#FF5C8D',
    opacity: 0.4,
    zIndex: 0,
    elevation: 10,
  },
  glowLayerLarge: {
    position: 'absolute',
    width: 110,
    height: 110,
    borderRadius: 20,
    backgroundColor: '#FF5C8D',
    opacity: 0.2,
    zIndex: 0,
  },
  glowLayerMedium: {
    position: 'absolute',
    width: 105,
    height: 105,
    borderRadius: 25,
    backgroundColor: '#FF5C8D',
    opacity: 0.3,
    zIndex: 0,
  },
  glowLayerSmall: {
    position: 'absolute',
    width: 100,
    height: 100,
    borderRadius: 30,
    backgroundColor: '#FF5C8D',
    opacity: 0.5,
    zIndex: 0,
  },
});
