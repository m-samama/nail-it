import React, {useState, useRef, useContext, useCallback} from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  StatusBar,
  Alert,
} from 'react-native';
import {launchImageLibrary} from 'react-native-image-picker';
import ViewShot from 'react-native-view-shot';
import storage from '@react-native-firebase/storage';
import firestore from '@react-native-firebase/firestore';
import auth from '@react-native-firebase/auth';
import EarthyElegance from '../components/moodboards/EarthyElegance';
import Header from '../components/Header';
import {UserContext} from '../context/UserContext';

const MoodboardScreen = () => {
  const [selectedImages, setSelectedImages] = useState([]);
  const [title, setTitle] = useState('');
  const [colorSwatches, setColorSwatches] = useState([]);
  const {user} = useContext(UserContext);
  const viewShotRef = useRef();
  const [uploading, setUploading] = useState(false);

  const saveMoodboard = useCallback(async () => {
    if (!auth().currentUser || !user) return Alert.alert('Please log in');
    if (selectedImages.length < 5 || !title)
      return Alert.alert('Add 5 images and a title');

    setUploading(true);
    try {
      const uri = await viewShotRef.current.capture();
      const filename = `moodboards/${auth().currentUser.id}/${Date.now()}.jpg`;
      const ref = storage().ref(filename);
      await ref.putFile(uri);
      const downloadURL = await ref.getDownloadURL();

      await firestore().collection('moodboards').add({
        userId: user.id,
        creatorName: user.name,
        creatorCountry: user.country,
        imageUrl: downloadURL,
        templateName: 'Earthy Elegance',
        colors: colorSwatches,
        title,
        createdAt: firestore.FieldValue.serverTimestamp(),
      });

      Alert.alert('Success', 'Moodboard saved to your profile');
      setSelectedImages([]);
      setTitle('');
      setColorSwatches([]);
    } catch (error) {
      console.error('Upload error:', error);
      Alert.alert('Error', 'Failed to save moodboard.');
    } finally {
      setUploading(false);
    }
  }, [selectedImages, colorSwatches, title, user]);

  const pickImageAtIndex = index => {
    launchImageLibrary({mediaType: 'photo'}, response => {
      if (!response.didCancel && response.assets) {
        const newImages = [...selectedImages];
        newImages[index] = response.assets[0].uri;
        setSelectedImages(newImages);
      }
    });
  };

  const pickColorAtIndex = index => {
    const randomColor = '#' + Math.floor(Math.random() * 16777215).toString(16);
    const updatedColors = [...colorSwatches];
    updatedColors[index] = randomColor;
    setColorSwatches(updatedColors);
  };

  const removeColorAtIndex = index => {
    const updated = [...colorSwatches];
    updated.splice(index, 1);
    setColorSwatches(updated);
  };

  return (
    <>
      <Header />
      <ScrollView contentContainerStyle={styles.container}>
        <StatusBar barStyle="dark-content" backgroundColor="#fff" />
        <Text style={styles.title}>Create Your Moodboard</Text>

        <View style={styles.previewContainer}>
          <ViewShot ref={viewShotRef} options={{format: 'jpg', quality: 0.95}}>
            <EarthyElegance
              images={selectedImages}
              title={title}
              setTitle={setTitle}
              colors={colorSwatches}
              onPickImage={pickImageAtIndex}
              onPickColor={pickColorAtIndex}
              onRemoveColor={removeColorAtIndex}
            />
          </ViewShot>
        </View>

        {selectedImages.length === 5 && title && (
          <TouchableOpacity
            style={[styles.saveButton, uploading && {opacity: 0.6}]}
            onPress={saveMoodboard}
            disabled={uploading}>
            <Text style={styles.saveText}>
              {uploading ? 'Saving...' : 'Save to Profile'}
            </Text>
          </TouchableOpacity>
        )}
      </ScrollView>
    </>
  );
};

export default MoodboardScreen;

const styles = StyleSheet.create({
  container: {
    padding: 20,
    paddingBottom: 60,
    backgroundColor: '#fff',
    flexGrow: 1,
    paddingTop: StatusBar.currentHeight || 30,
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
  },
  previewContainer: {
    alignItems: 'center',
    marginBottom: 30,
  },
  saveButton: {
    backgroundColor: '#000',
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
  },
  saveText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
