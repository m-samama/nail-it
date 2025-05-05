import React, {useContext} from 'react';
import {
  View,
  Text,
  StyleSheet,
  ImageBackground,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import {UserContext} from '../context/UserContext';
import Header from '../components/Header';

const screenWidth = Dimensions.get('window').width;

const SingleMoodboardScreen = ({route, navigation}) => {
  const {moodboard, previousScreen} = route.params || {};
  const {user} = useContext(UserContext);

  return (
    <View style={styles.container}>
      <Header previousScreen={previousScreen} />
      <ImageBackground
        source={{uri: moodboard.imageUrl}}
        style={styles.image}
        resizeMode="cover"></ImageBackground>

      <View style={styles.infoContainer}>
        <Text style={styles.templateTitle}>{moodboard.templateName}</Text>
        {moodboard.creatorId !== 'admin' ? (
          <TouchableOpacity
            onPress={() =>
              navigation.navigate(
                moodboard.creatorId === user.uid ? 'MyProfile' : 'UserProfile',
                {userId: moodboard.creatorId},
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
  image: {
    width: screenWidth,
    height: screenWidth,
    justifyContent: 'flex-end',
  },
  mainIconContainer: {
    position: 'absolute',
    bottom: 20,
    right: 0,
    backgroundColor: '#C85D7C',
    paddingEnd: 10,
    paddingStart: 10,
    paddingVertical: 10,
    borderTopStartRadius: 20,
    borderBottomStartRadius: 20,
    zIndex: 999,
    elevation: 10,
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
