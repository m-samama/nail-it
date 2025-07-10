import React, {useState, useContext} from 'react';
import {View, Alert, StyleSheet, TouchableOpacity, Text} from 'react-native';
import firestore from '@react-native-firebase/firestore';
import storage from '@react-native-firebase/storage';
import EarthyElegance from '../components/moodboards/EarthyElegance';
import {UserContext} from '../context/UserContext';
import Header from '../components/Header';
import {ScrollView} from 'react-native';

const EditMoodboardScreen = ({route, navigation}) => {
  const {moodboard} = route.params;
  const {user} = useContext(UserContext);

  const [title, setTitle] = useState(moodboard?.title || '');
  const [images, setImages] = useState(
    (moodboard.images || []).map(img =>
      typeof img === 'string' ? {uri: img} : img,
    ),
  );
  const [colors, setColors] = useState(moodboard.colors || []);
  const [colorPickerIndex, setColorPickerIndex] = useState(null);
  const [error, setError] = useState([]);
  const handleDelete = () => {
    Alert.alert(
      'Delete Moodboard',
      'Are you sure you want to permanently delete this moodboard?',
      [
        {text: 'Cancel', style: 'cancel'},
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              // Delete each image from storage
              await Promise.all(
                images.map(async (img, index) => {
                  if (img?.uri && !img.uri.startsWith('http')) return; // Skip invalid

                  const filename = `img${index}.jpg`;
                  const ref = storage().ref(
                    `moodboards/${user.id}/${filename}`,
                  );
                  try {
                    await ref.delete(); // try to delete, ignore if not found
                  } catch (err) {
                    console.warn(
                      `Couldn't delete image ${filename}:`,
                      err?.message,
                    );
                  }
                }),
              );

              // Delete the moodboard document
              await firestore()
                .collection('moodboards')
                .doc(moodboard.id)
                .delete();

              // Navigate back
              navigation.navigate('Profile');
            } catch (e) {
              console.error(e);
              Alert.alert('Error', 'Failed to delete moodboard.');
            }
          },
        },
      ],
    );
  };

  const handleSave = async () => {
    try {
      const uploaded = await Promise.all(
        images.map(async (img, index) => {
          if (!img?.uri) return null;
          if (img.uri.startsWith('http')) return img.uri;
          const ref = storage().ref(`moodboards/${user.id}/img${index}.jpg`);
          await ref.putFile(img.uri);
          return await ref.getDownloadURL();
        }),
      );

      const finalImages = uploaded.map(
        (img, index) => img || moodboard.images?.[index] || null,
      );

      await firestore().collection('moodboards').doc(moodboard.id).update({
        title,
        images: finalImages,
        colors,
      });

      navigation.navigate('SingleMoodboard', {
        moodboard: {
          ...moodboard,
          title,
          images: finalImages,
          colors,
        },
      });
    } catch (e) {
      console.error(e);
      Alert.alert('Error', 'Could not save moodboard.');
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.scrollContainer}>
      <Header />
      <EarthyElegance
        title={title}
        setTitle={setTitle}
        images={images}
        setImages={setImages}
        colors={colors}
        setColors={setColors}
        colorPickerIndex={colorPickerIndex}
        setColorPickerIndex={setColorPickerIndex}
        error={error}
      />
      <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
        <Text style={styles.saveButtonText}>Save Moodboard</Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.deleteButton} onPress={handleDelete}>
        <Text style={styles.deleteButtonText}>Delete Moodboard</Text>
      </TouchableOpacity>
    </ScrollView>
  );
};

export default EditMoodboardScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  saveButton: {
    marginTop: 20,
    marginHorizontal: 40,
    backgroundColor: '#000',
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  deleteButton: {
    marginTop: 10,
    marginHorizontal: 40,
    backgroundColor: '#f44336',
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
  },
  deleteButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  scrollContainer: {
    paddingBottom: 60,
    backgroundColor: '#fff',
  },
});
