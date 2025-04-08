// 📦 components/moodboards/templates.js
import React from 'react';
import {View, Image, StyleSheet, Text} from 'react-native';

export const VogueSpread = ({images}) => {
  return (
    <View style={styles.vogueContainer}>
      <View style={styles.vogueTopRow}>
        <Image source={{uri: images[0]}} style={styles.vogueTallImage} />
        <Image source={{uri: images[1]}} style={styles.vogueTallImage} />
      </View>
      <View style={styles.vogueBottomRow}>
        <Image source={{uri: images[2]}} style={styles.vogueWideImage} />
        <Image source={{uri: images[3]}} style={styles.vogueWideImage} />
        <Image source={{uri: images[4]}} style={styles.vogueWideImage} />
      </View>
    </View>
  );
};

export const LookbookStack = ({images}) => {
  return (
    <View style={styles.stackContainer}>
      {images.map((img, index) => (
        <Image
          key={index}
          source={{uri: img}}
          style={[
            styles.stackImage,
            {top: index * 10, left: index * 10, zIndex: 5 - index},
          ]}
        />
      ))}
    </View>
  );
};

export const PolaroidChic = ({images}) => {
  return (
    <View style={styles.polaroidContainer}>
      {images.map((img, index) => (
        <View key={index} style={styles.polaroidCard}>
          <Image source={{uri: img}} style={styles.polaroidImage} />
          <Text style={styles.polaroidText}>Look {index + 1}</Text>
        </View>
      ))}
    </View>
  );
};

export const RunwayRow = ({images}) => {
  return (
    <View style={styles.runwayContainer}>
      {images.map((img, index) => (
        <Image key={index} source={{uri: img}} style={styles.runwayImage} />
      ))}
    </View>
  );
};

export const DesignerFocus = ({images}) => {
  return (
    <View style={styles.designerContainer}>
      <Image source={{uri: images[0]}} style={styles.designerMainImage} />
      <View style={styles.detailGrid}>
        {images.slice(1).map((img, index) => (
          <Image key={index} source={{uri: img}} style={styles.detailImage} />
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  vogueContainer: {
    margin: 10,
  },
  vogueTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  vogueBottomRow: {
    flexDirection: 'row',
    marginTop: 10,
    justifyContent: 'space-between',
  },
  vogueTallImage: {
    width: '48%',
    height: 200,
    borderRadius: 12,
  },
  vogueWideImage: {
    width: '32%',
    height: 100,
    borderRadius: 12,
  },
  stackContainer: {
    position: 'relative',
    width: 220,
    height: 220,
    margin: 20,
  },
  stackImage: {
    position: 'absolute',
    width: 200,
    height: 200,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#fff',
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowOffset: {width: 0, height: 3},
    shadowRadius: 5,
  },
  polaroidContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
  polaroidCard: {
    width: '40%',
    alignItems: 'center',
    margin: 10,
    backgroundColor: '#fff',
    padding: 10,
    borderRadius: 8,
    elevation: 2,
  },
  polaroidImage: {
    width: '100%',
    height: 120,
    marginBottom: 5,
    borderRadius: 8,
  },
  polaroidText: {
    fontSize: 12,
    fontStyle: 'italic',
    color: '#444',
  },
  runwayContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 10,
  },
  runwayImage: {
    width: '18%',
    height: 120,
    borderRadius: 10,
  },
  designerContainer: {
    padding: 10,
  },
  designerMainImage: {
    width: '100%',
    height: 200,
    borderRadius: 12,
    marginBottom: 10,
  },
  detailGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  detailImage: {
    width: '48%',
    height: 100,
    borderRadius: 10,
    marginBottom: 10,
  },
});
