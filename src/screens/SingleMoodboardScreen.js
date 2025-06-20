import React, {useContext} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  ScrollView,
} from 'react-native';
import {UserContext} from '../context/UserContext';
import Header from '../components/Header';
import EarthyEleganceDisplay from '../components/moodboards/EarthyEleganceDisplay';

const CARD_WIDTH = 360;
const CARD_HEIGHT = 540;

const SingleMoodboardScreen = ({route, navigation}) => {
  const {moodboard} = route.params || {};
  const {user} = useContext(UserContext);

  return (
    <View style={styles.container}>
      <Header />
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <View style={styles.centeredMoodboard}>
          <EarthyEleganceDisplay
            images={moodboard.images}
            layout={moodboard.layout}
            title={moodboard.title}
            colors={moodboard.colors}
            onImagePress={index => {
              // For now, log or alert
              console.log(`Pressed image ${index}`);
              // Or later: openProductModal(moodboard.products[index])
            }}
          />
        </View>
      </ScrollView>
    </View>
  );
};

export default SingleMoodboardScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  scrollContainer: {
    alignItems: 'center',
    paddingBottom: 40,
  },
  centeredMoodboard: {
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
    // marginTop: 20,
  },
  infoContainer: {
    paddingTop: 20,
    paddingHorizontal: 20,
    alignItems: 'center',
  },
  templateTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  creatorText: {
    fontSize: 16,
    fontWeight: '300',
    color: 'gray',
  },
});
