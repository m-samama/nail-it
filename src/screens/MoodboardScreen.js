// 📱 screens/MoodboardScreen.jsx
import React, {useState} from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  FlatList,
  StatusBar,
} from 'react-native';
import {launchImageLibrary} from 'react-native-image-picker';
import ViewShot from 'react-native-view-shot';
import storage from '@react-native-firebase/storage';
import firestore from '@react-native-firebase/firestore';
import auth from '@react-native-firebase/auth';
import {
  VogueSpread,
  LookbookStack,
  PolaroidChic,
  RunwayRow,
  DesignerFocus,
} from '../components/moodboards/templates';

const templates = [
  {key: 'vogue', name: 'Vogue Spread', component: VogueSpread},
  {key: 'stack', name: 'Lookbook Stack', component: LookbookStack},
  {key: 'polaroid', name: 'Polaroid Chic', component: PolaroidChic},
  {key: 'runway', name: 'Runway Row', component: RunwayRow},
  {key: 'designer', name: 'Designer Focus', component: DesignerFocus},
];

const MoodboardScreen = () => {
  const [selectedImages, setSelectedImages] = useState([]);
  const [selectedTemplate, setSelectedTemplate] = useState(templates[0]);
  const [uploading, setUploading] = useState(false);
  const viewShotRef = React.useRef();

  const pickImages = () => {
    launchImageLibrary({selectionLimit: 5, mediaType: 'photo'}, response => {
      if (!response.didCancel && response.assets) {
        const uris = response.assets.map(asset => asset.uri);
        setSelectedImages(uris);
      }
    });
  };

  const saveMoodboard = async () => {
    if (!auth().currentUser) return alert('Please log in');
    setUploading(true);
    try {
      const uri = await viewShotRef.current.capture();
      const filename = `moodboards/${auth().currentUser.uid}/${Date.now()}.jpg`;
      const ref = storage().ref(filename);
      await ref.putFile(uri);
      const downloadURL = await ref.getDownloadURL();

      await firestore().collection('moodboards').add({
        userId: auth().currentUser.uid,
        imageUrl: downloadURL,
        template: selectedTemplate.name,
        createdAt: firestore.FieldValue.serverTimestamp(),
      });

      alert('Moodboard saved to your profile!');
      setSelectedImages([]);
    } catch (error) {
      console.error('Error uploading moodboard:', error);
      alert('Failed to save moodboard.');
    } finally {
      setUploading(false);
    }
  };

  const renderTemplate = () => {
    const TemplateComponent = selectedTemplate.component;
    return <TemplateComponent images={selectedImages} />;
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />

      <Text style={styles.title}>Choose Your Moodboard Style</Text>

      <FlatList
        horizontal
        data={templates}
        keyExtractor={item => item.key}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.templateList}
        renderItem={({item}) => (
          <TouchableOpacity
            onPress={() => setSelectedTemplate(item)}
            style={[
              styles.templateButton,
              selectedTemplate.key === item.key && styles.selectedButton,
            ]}>
            <Text
              style={
                selectedTemplate.key === item.key
                  ? styles.selectedText
                  : styles.templateText
              }>
              {item.name}
            </Text>
          </TouchableOpacity>
        )}
      />

      <TouchableOpacity style={styles.pickButton} onPress={pickImages}>
        <Text style={styles.pickText}>
          {selectedImages.length > 0
            ? 'Change Selected Images'
            : 'Pick 5 Images'}
        </Text>
      </TouchableOpacity>

      <View style={styles.previewContainer}>
        <ViewShot ref={viewShotRef} options={{format: 'jpg', quality: 0.9}}>
          {renderTemplate()}
        </ViewShot>
      </View>

      {selectedImages.length > 0 && (
        <TouchableOpacity
          style={[styles.saveButton, uploading && {opacity: 0.6}]}
          onPress={saveMoodboard}
          disabled={uploading}>
          <Text style={styles.saveText}>
            {uploading ? 'Saving...' : 'Save Moodboard to Profile'}
          </Text>
        </TouchableOpacity>
      )}
    </ScrollView>
  );
};

export default MoodboardScreen;

const styles = StyleSheet.create({
  container: {
    padding: 20,
    paddingBottom: 40,
    backgroundColor: '#fff',
    flexGrow: 1,
    paddingTop: StatusBar.currentHeight || 30,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 15,
    textAlign: 'center',
  },
  templateList: {
    paddingBottom: 10,
  },
  templateButton: {
    marginRight: 10,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#aaa',
  },
  selectedButton: {
    backgroundColor: '#C85D7C',
    borderColor: '#C85D7C',
  },
  templateText: {
    fontSize: 14,
    color: '#555',
  },
  selectedText: {
    fontSize: 14,
    color: '#fff',
    fontWeight: 'bold',
  },
  pickButton: {
    marginVertical: 20,
    backgroundColor: '#C85D7C',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  pickText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
  previewContainer: {
    marginTop: 10,
    alignItems: 'center',
    minHeight: 200,
  },
  saveButton: {
    marginTop: 20,
    backgroundColor: '#000',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  saveText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
