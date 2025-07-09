import React, {useState, useContext} from 'react';
import {View, Alert, StyleSheet, TouchableOpacity, Text} from 'react-native';
import firestore from '@react-native-firebase/firestore';
import storage from '@react-native-firebase/storage';
import EarthyElegance from '../components/moodboards/EarthyElegance';
import {UserContext} from '../context/UserContext';
import Header from '../components/Header';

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

  const handleSave = async () => {
    const validationErrors = [];
    if (!title.trim()) validationErrors.push('title');
    if (images.filter(img => img?.uri).length < 5)
      validationErrors.push('images');
    if (colors.length < 4) validationErrors.push('colors');

    if (validationErrors.length) {
      setError(validationErrors);
      Alert.alert('Missing fields', 'Fill in all required fields');
      return;
    }

    try {
      const uploaded = await Promise.all(
        images.map(async (img, index) => {
          if (img.uri.startsWith('http')) return img.uri;
          const ref = storage().ref(
            `moodboards/${moodboard.id}/img${index}.jpg`,
          );
          await ref.putFile(img.uri);
          return await ref.getDownloadURL();
        }),
      );

      await firestore().collection('moodboards').doc(moodboard.id).update({
        title,
        images: uploaded,
        colors,
      });

      navigation.navigate('SingleMoodboard', {
        moodboard: {
          ...moodboard,
          title,
          images: uploaded,
          colors,
        },
      });
    } catch (e) {
      console.error(e);
      Alert.alert('Error', 'Could not save moodboard.');
    }
  };

  return (
    <View style={styles.container}>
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
    </View>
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
});
