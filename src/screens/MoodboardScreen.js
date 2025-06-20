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
import ViewShot from 'react-native-view-shot';
import storage from '@react-native-firebase/storage';
import firestore from '@react-native-firebase/firestore';
import auth from '@react-native-firebase/auth';
import EarthyElegance from '../components/moodboards/EarthyElegance';
import Header from '../components/Header';
import {UserContext} from '../context/UserContext';

const MoodboardScreen = () => {
  const [error, setError] = useState(null);
  const [selectedImages, setSelectedImages] = useState([]);
  const [title, setTitle] = useState('');
  const [colorSwatches, setColorSwatches] = useState([]);
  const [colorPickerIndex, setColorPickerIndex] = useState(null);
  const {user} = useContext(UserContext);
  const viewShotRef = useRef();
  const [uploading, setUploading] = useState(false);
  const [layoutData, setLayoutData] = useState({});

  const saveMoodboard = useCallback(async () => {
    if (!auth().currentUser || !user) return Alert.alert('Please log in');
    if (!title.trim()) {
      setError('Please enter a title.');
      return;
    }

    if (selectedImages.filter(Boolean).length < 5) {
      setError('Please select 5 images.');
      return;
    }

    setError(null); // clear previous error
    setUploading(true);
    try {
      const uri = await viewShotRef.current.capture();
      const filename = `moodboards/${auth().currentUser.uid}/${Date.now()}.jpg`;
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
        layout: layoutData, // 🔥 ADD THIS
        images: selectedImages, // 🔥 AND THIS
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

  return (
    <>
      <Header />
      <ScrollView contentContainerStyle={styles.container}>
        <StatusBar barStyle="dark-content" backgroundColor="#fff" />
        <View style={styles.previewContainer}>
          {error && <Text style={styles.errorText}>{error}</Text>}
          <ViewShot ref={viewShotRef} options={{format: 'jpg', quality: 0.95}}>
            <View style={styles.solidWhiteWrapper}>
              <EarthyElegance
                images={selectedImages}
                setImages={setSelectedImages}
                title={title}
                setTitle={setTitle}
                colors={colorSwatches}
                setColors={setColorSwatches}
                colorPickerIndex={colorPickerIndex}
                setColorPickerIndex={setColorPickerIndex}
                error={error}
                setLayoutData={setLayoutData} // 🔥 ADD THIS
              />
            </View>
          </ViewShot>
        </View>

        <TouchableOpacity
          style={[styles.saveButton, uploading && {opacity: 0.6}]}
          onPress={saveMoodboard}
          disabled={uploading}>
          <Text style={styles.saveText}>
            {uploading ? 'Saving...' : 'Save to Profile'}
          </Text>
        </TouchableOpacity>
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
  solidWhiteWrapper: {
    backgroundColor: '#fff', // 👈 solid white base
    padding: 0,
    margin: 0,
    borderRadius: 0,
  },
  errorText: {
    color: 'red',
    fontSize: 14,
    marginBottom: 8,
    textAlign: 'center',
    fontWeight: 700,
  },
});
