// src/components/PreloadImages.js
import React from 'react';
import {View, Image, StyleSheet} from 'react-native';
import {preloadIcons} from '../utils/preloadAssets';

const PreloadImages = () => {
  const icons = preloadIcons();

  return (
    <View style={styles.hidden}>
      {icons.map((icon, index) => (
        <Image
          key={index}
          source={icon}
          resizeMode="contain"
          style={styles.icon}
        />
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  hidden: {
    position: 'absolute',
    width: 1,
    height: 1,
    opacity: 0,
  },
  icon: {
    width: 1,
    height: 1,
  },
});

export default PreloadImages;
