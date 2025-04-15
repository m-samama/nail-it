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
  Image,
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
  {
    key: 'vogue',
    name: 'Vogue Spread',
    component: VogueSpread,
    preview: require('../assets/moodboardPreviews/vogue.jpg'),
  },
  {
    key: 'stack',
    name: 'Lookbook Stack',
    component: LookbookStack,
    preview: require('../assets/moodboardPreviews/stack.jpg'),
  },
  {
    key: 'polaroid',
    name: 'Polaroid Chic',
    component: PolaroidChic,
    preview: require('../assets/moodboardPreviews/polaroid.jpg'),
  },
  {
    key: 'runway',
    name: 'Runway Row',
    component: RunwayRow,
    preview: require('../assets/moodboardPreviews/runway.jpg'),
  },
  {
    key: 'designer',
    name: 'Designer Focus',
    component: DesignerFocus,
    preview: require('../assets/moodboardPreviews/designer.jpg'),
  },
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
  const placeholderImages = [
    'https://plus.unsplash.com/premium_photo-1670348051093-a3f94b408bcb?q=80&w=1472&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
    'https://images.unsplash.com/photo-1610992015762-45dca7fa3a85?q=80&w=1564&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
    'https://images.unsplash.com/photo-1534131270927-b0704a572b6f?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MTV8fG5haWxzfGVufDB8fDB8fHww',
    'https://plus.unsplash.com/premium_photo-1673977139722-f65ad9900acd?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MjF8fG5haWxzfGVufDB8fDB8fHww',
    'https://images.unsplash.com/photo-1587393794661-ef05657e10b9?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MzB8fG5haWxzfGVufDB8fDB8fHww',
  ];
  const renderTemplate = () => {
    const TemplateComponent = selectedTemplate.component;
    const imagesToShow =
      selectedImages.length > 0 ? selectedImages : placeholderImages;
    return <TemplateComponent images={imagesToShow} />;
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />

      <Text style={styles.title}>Choose Your Moodboard Style</Text>

      <View style={styles.templateScrollContainer}>
        <FlatList
          horizontal
          data={templates}
          keyExtractor={item => item.key}
          contentContainerStyle={styles.horizontalScroll}
          showsHorizontalScrollIndicator={false}
          renderItem={({item}) => (
            <TouchableOpacity
              onPress={() => setSelectedTemplate(item)}
              style={[
                styles.templateThumbnailCard,
                selectedTemplate.key === item.key && styles.selectedCard,
              ]}>
              <Image source={item.preview} style={styles.thumbnailImage} />
              <Text style={styles.thumbnailText}>{item.name}</Text>
            </TouchableOpacity>
          )}
        />
      </View>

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
  previewImage: {
    width: 80,
    height: 80,
    borderRadius: 10,
    marginBottom: 5,
    resizeMode: 'cover',
  },
  templateScrollContainer: {
    marginBottom: 20,
  },

  fullTemplateCard: {
    marginBottom: 15,
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: '#ccc',
  },

  selectedCard: {
    borderColor: '#C85D7C',
  },

  fullPreviewImage: {
    width: '100%',
    height: 300,
    resizeMode: 'cover',
  },

  templateText: {
    fontSize: 16,
    textAlign: 'center',
    paddingVertical: 8,
    fontWeight: '500',
    color: '#333',
  },

  selectedText: {
    color: '#C85D7C',
    fontWeight: 'bold',
  },
  horizontalScroll: {
    paddingVertical: 10,
    paddingHorizontal: 5,
    marginBottom: 10,
  },
  templateThumbnailCard: {
    marginRight: 12,
    alignItems: 'center',
    borderRadius: 10,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: '#ccc',
    width: 100,
    backgroundColor: '#f9f9f9',
  },

  thumbnailImage: {
    width: 100,
    height: 60,
    resizeMode: 'cover',
  },

  thumbnailText: {
    fontSize: 11,
    textAlign: 'center',
    paddingVertical: 4,
    paddingHorizontal: 4,
    color: '#333',
    fontWeight: '500',
  },
  liveThumbnailCard: {
    width: 140,
    height: 140,
    borderWidth: 1,
    borderColor: '#ccc',
    marginRight: 10,
    borderRadius: 10,
    overflow: 'hidden',
    backgroundColor: '#fff',
  },
});
