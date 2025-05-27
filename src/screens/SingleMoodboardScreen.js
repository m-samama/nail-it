import React, {useContext} from 'react';
import {
  View,
  Text,
  StyleSheet,
  ImageBackground,
  TouchableOpacity,
  Dimensions,
  Image,
} from 'react-native';
import {UserContext} from '../context/UserContext';
import Header from '../components/Header';

const screenWidth = Dimensions.get('window').width;

const SingleMoodboardScreen = ({route, navigation}) => {
  const {moodboard} = route.params || {};
  console.log(moodboard);
  const {user} = useContext(UserContext);
  return (
    <View style={styles.container}>
      <Header />
      <View style={styles.imageContainer}>
        <Image source={{uri: moodboard.imageUrl}} style={styles.image} />
      </View>

      <View style={styles.infoContainer}>
        <Text style={styles.templateTitle}>
          Template: {moodboard.templateName}
        </Text>
        {moodboard.creatorId !== 'admin' ? (
          <TouchableOpacity
            onPress={() =>
              navigation.navigate(
                moodboard.userId === user.id ? 'MyProfile' : 'UserProfile',
                moodboard.userId === user.id
                  ? {screen: 'Profile'}
                  : {userId: moodboard.userId},
              )
            }>
            <Text style={styles.creatorText}>
              {moodboard.creatorName}, {moodboard.creatorCountry}
            </Text>
          </TouchableOpacity>
        ) : (
          <Text style={styles.creatorText}>
            {moodboard.creatorName}, {moodboard.creatorCountry}
          </Text>
        )}
      </View>
    </View>
  );
};

export default SingleMoodboardScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  imageContainer: {
    width: screenWidth,
    aspectRatio: 1,
    alignSelf: 'center',
    backgroundColor: '#fff',
    marginTop: 10,
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: '100%',
    backgroundColor: '#fff',
    resizeMode: 'contain',
  },
  infoContainer: {
    padding: 20,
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
