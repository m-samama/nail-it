// Optimized MoodboardScreen.jsx
import React, {useState, useRef, useMemo, useCallback, useContext} from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  FlatList,
  StatusBar,
  Image,
  Alert,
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
import Header from '../components/Header';
import {UserContext} from '../context/UserContext';
import {useTranslation} from 'react-i18next';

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

const placeholderImages = [
  'https://plus.unsplash.com/premium_photo-1670348051093-a3f94b408bcb?q=80&w=1472&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1610992015762-45dca7fa3a85?q=80&w=1564&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1534131270927-b0704a572b6f?w=500&auto=format&fit=crop',
  'https://plus.unsplash.com/premium_photo-1673977139722-f65ad9900acd?w=500&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1587393794661-ef05657e10b9?w=500&auto=format&fit=crop',
];

const MoodboardScreen = () => {
  const [selectedImages, setSelectedImages] = useState([]);
  const [selectedTemplate, setSelectedTemplate] = useState(templates[0]);
  const {t} = useTranslation();
  const [uploading, setUploading] = useState(false);
  const viewShotRef = useRef();
  const {user} = useContext(UserContext);

  const pickImages = useCallback(() => {
    launchImageLibrary({selectionLimit: 5, mediaType: 'photo'}, response => {
      if (!response.didCancel && response.assets) {
        const uris = response.assets.map(asset => asset.uri);
        setSelectedImages(uris);
      }
    });
  }, []);

  const saveMoodboard = useCallback(async () => {
    if (!auth().currentUser || !user) return Alert.alert('Please log in');
    setUploading(true);
    try {
      const uri = await viewShotRef.current.capture();
      const filename = `moodboards/${auth().currentUser.uid}/${Date.now()}.jpg`;
      const ref = storage().ref(filename);
      await ref.putFile(uri);
      const downloadURL = await ref.getDownloadURL();

      await firestore().collection('moodboards').add({
        userId: auth().currentUser.uid,
        creatorName: user.name,
        creatorCountry: user.country,
        creatorId: user.uid,
        imageUrl: downloadURL,
        templateName: selectedTemplate.name,
        createdAt: firestore.FieldValue.serverTimestamp(),
      });

      Alert.alert(
        t('Moodboards.success'),
        t('Moodboards.saved_to_your_profile'),
      );
      setSelectedImages([]);
    } catch (error) {
      console.error('Error uploading moodboard:', error);
      Alert.alert('Error', 'Failed to save moodboard.');
    } finally {
      setUploading(false);
    }
  }, [selectedTemplate, viewShotRef, user]);

  const renderTemplate = useMemo(() => {
    const TemplateComponent = selectedTemplate.component;
    const imagesToShow =
      selectedImages.length > 0 ? selectedImages : placeholderImages;
    return <TemplateComponent images={imagesToShow} />;
  }, [selectedImages, selectedTemplate]);

  return (
    <>
      <Header />
      <ScrollView contentContainerStyle={styles.container}>
        <StatusBar barStyle="dark-content" backgroundColor="#fff" />
        <Text style={styles.title}>{t('Moodboards.choose_your_style')}</Text>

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
              ? t('Moodboards.changed_selected_images')
              : t('Moodboards.pick_5_images')}
          </Text>
        </TouchableOpacity>

        <View style={styles.previewContainer}>
          <ViewShot ref={viewShotRef} options={{format: 'jpg', quality: 0.9}}>
            {renderTemplate}
          </ViewShot>
        </View>

        {selectedImages.length > 0 && (
          <TouchableOpacity
            style={[styles.saveButton, uploading && {opacity: 0.6}]}
            onPress={saveMoodboard}
            disabled={uploading}>
            <Text style={styles.saveText}>
              {uploading
                ? t('Moodboards.saving')
                : t('Moodboards.save_to_profile')}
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
  templateScrollContainer: {
    marginBottom: 20,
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
  selectedCard: {
    borderColor: '#C85D7C',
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
});
