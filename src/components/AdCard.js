import React from 'react';
import {
  View,
  TouchableOpacity,
  Image,
  Dimensions,
  StyleSheet,
  Linking,
} from 'react-native';

const cardWidth = (Dimensions.get('window').width - 30) / 2;

const AdCard = ({ad, style}) => {
  if (!ad || !ad.adImage) return null;

  const handlePress = () => {
    if (ad.adUrl) Linking.openURL(ad.adUrl);
  };

  return (
    <TouchableOpacity style={[styles.designCard, style]} onPress={handlePress}>
      <View style={[styles.imageWrapper]}>
        <Image
          source={{uri: ad.adImage}}
          style={styles.image}
          resizeMode="cover"
        />
      </View>
    </TouchableOpacity>
  );
};

export default AdCard;

const styles = StyleSheet.create({
  designCard: {
    width: '48%',
    marginBottom: 10,
    backgroundColor: '#fff',
    borderRadius: 10,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 5,
    shadowOffset: {width: 0, height: 4},
    elevation: 8,
    marginHorizontal: 15,
  },
  imageWrapper: {
    width: '100%',
    borderRadius: 10,
    overflow: 'hidden',
    backgroundColor: '#eee',
  },
  image: {
    width: '100%',
    aspectRatio: 1,
    borderRadius: 10,
  },
});
