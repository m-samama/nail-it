import React, {useState, useContext} from 'react';
import firestore from '@react-native-firebase/firestore';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  TextInput,
  Modal,
  StyleSheet,
  Dimensions,
} from 'react-native';
import {useRoute} from '@react-navigation/native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import AppIcon from '../components/AppIcon';
import downloadIcon from '../assets/icons/downloadIcon.png';
import facebookIcon from '../assets/icons/facebook.png';
import whatsappIcon from '../assets/icons/whatsapp.png';
import instagramIcon from '../assets/icons/insta.png';
import generalStyles from '../assets/styles/generalStyles';
import {uploadImageToStorage} from '../utils/storage';
import {UserContext} from '../context/UserContext';
import {createDesign} from '../utils/firestore';
import Spinner from '../components/Spinner';
import {
  downloadImage,
  shareToInstagram,
  shareToFacebook,
  shareToWhatsApp,
} from '../helpers';

const screenHeight = Dimensions.get('window').height;
const IMAGE_CONTAINER_HEIGHT = Math.min(
  600,
  Math.max(300, Math.round(screenHeight * 0.55)),
);

const UploadPreviewScreen = ({navigation}) => {
  const {user} = useContext(UserContext);
  const route = useRoute();
  const {imageUri} = route.params;
  const [downloading, setDownloading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [designTitle, setDesignTitle] = useState('');
  const [uploadType, setUploadType] = useState(null);
  const [uploading, setUploading] = useState(false);
  const insets = useSafeAreaInsets();

  // const handleDownload = () => {
  //   console.log(imageUri);
  //   downloadImage(imageUri, setDownloading);
  // };
  // const handleInstagramShare = () => shareToInstagram(imageUri);
  // const handleFacebookShare = () => shareToFacebook(imageUri);
  // const handleWhatsappShare = () => shareToWhatsApp(imageUri);

  const triggerUpload = type => {
    setUploadType(type);
    setModalVisible(true);
  };

  const handleUpload = async () => {
    if (!designTitle.trim()) {
      alert('Please enter a title for your design.');
      return;
    }

    try {
      setModalVisible(false);
      setUploading(true); // 🔄 Start spinner

      const isPrivate = uploadType === 'private';
      const userId = user._user.uid;

      const uploadedImageUrl = await uploadImageToStorage(imageUri, userId);

      const designData = {
        title: designTitle,
        imageUrl: uploadedImageUrl,
        creatorId: userId,
        creatorName: user.name,
        creatorCountry: user.country || 'Unknown',
        private: isPrivate,
      };

      const newDesign = await createDesign(designData);

      if (newDesign) {
        alert(
          `Design ${
            isPrivate ? 'saved to profile' : 'shared to inspirations'
          } successfully!`,
        );
        setModalVisible(false);
        setDesignTitle('');
        navigation.reset({
          index: 0,
          routes: [
            {
              name: 'Main',
              params: {screen: isPrivate ? 'MyProfile' : undefined},
            },
          ],
        });
      } else {
        alert('Failed to upload design.');
      }
    } catch (error) {
      console.error('🔥 Upload failed:', error);
      alert('Error uploading image.');
    } finally {
      setUploading(false); // ✅ Stop spinner
    }
  };

  return (
    <View style={styles.container}>
      {/* 🖼️ Image Preview */}
      <Modal transparent={true} animationType="fade" visible={!!downloading}>
        <View style={styles.modalBackground}>
          <View style={styles.modalContent}>
            <Spinner />
            <Text style={styles.loadingText}>Downloading Image...</Text>
          </View>
        </View>
      </Modal>
      <Modal transparent={true} animationType="fade" visible={uploading}>
        <View style={styles.modalBackground}>
          <View style={styles.modalContent}>
            <Spinner />
            <Text style={styles.loadingText}>Uploading Design...</Text>
          </View>
        </View>
      </Modal>
      <View
        style={[styles.imageContainer, {maxHeight: IMAGE_CONTAINER_HEIGHT}]}>
        <Image source={{uri: imageUri}} style={styles.image} />
        <View style={styles.iconContainer}>
          <TouchableOpacity
            style={styles.iconButton}
            onPress={() => alert('WA')}>
            <AppIcon iconSource={whatsappIcon} size={20} />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.iconButton}
            onPress={() => alert('facebook')}>
            <AppIcon iconSource={facebookIcon} size={20} />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.iconButton}
            onPress={() => alert('insta')}>
            <AppIcon iconSource={instagramIcon} size={20} />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.iconButton}
            onPress={() => alert('download')}>
            <AppIcon iconSource={downloadIcon} size={20} color="white" />
          </TouchableOpacity>
        </View>
      </View>

      {/* 🔘 Action Buttons */}
      <View
        style={[styles.buttonContainer, {paddingBottom: insets.bottom + 16}]}>
        <TouchableOpacity
          style={[
            generalStyles.button,
            generalStyles.buttonBlack,
            generalStyles.marginBtmSM,
            generalStyles.smallerButton,
          ]}
          onPress={() => triggerUpload('public')}>
          <Text style={generalStyles.buttonText}>Share to Inspirations</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            generalStyles.button,
            generalStyles.buttonBlack,
            generalStyles.smallerButton,
          ]}
          onPress={() => triggerUpload('private')}>
          <Text style={generalStyles.buttonText}>Save to My Profile only</Text>
        </TouchableOpacity>
      </View>

      {/* 🛠️ Modal */}
      <Modal
        visible={modalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setModalVisible(false)}>
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Enter Design Title</Text>
            <TextInput
              style={styles.input}
              placeholder="Design Title"
              placeholderTextColor="#aaa"
              value={designTitle}
              onChangeText={setDesignTitle}
            />
            <TouchableOpacity style={styles.modalButton} onPress={handleUpload}>
              <Text style={styles.modalButtonText}>Submit</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.cancelButton}
              onPress={() => setModalVisible(false)}>
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
};

export default UploadPreviewScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    marginTop: 32,
  },
  imageContainer: {
    width: '100%',
  },
  image: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  iconContainer: {
    position: 'absolute',
    bottom: 10,
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '80%',
    alignSelf: 'center',
    paddingVertical: 10,
  },
  iconButton: {
    backgroundColor: '#C85D7C',
    padding: 15,
    borderRadius: 30,
  },
  buttonContainer: {
    alignItems: 'center',
    marginTop: 20,
    paddingHorizontal: 20,
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  modalContent: {
    backgroundColor: '#fff',
    padding: 30,
    borderRadius: 15,
    width: '85%',
    alignItems: 'center',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 15,
    color: '#333',
  },
  input: {
    borderWidth: 1,
    borderColor: '#aaa',
    borderRadius: 10,
    width: '100%',
    padding: 10,
    marginBottom: 15,
    color: '#000',
    textAlign: 'center',
  },
  modalButton: {
    backgroundColor: '#C85D7C',
    paddingVertical: 12,
    paddingHorizontal: 30,
    borderRadius: 10,
    marginBottom: 10,
  },
  modalButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 16,
  },
  cancelButton: {
    marginTop: 5,
  },
  cancelText: {
    color: '#999',
    fontSize: 14,
    textDecorationLine: 'underline',
  },
  loadingText: {
    fontSize: 14,
    color: 'gray',
    textAlign: 'center',
    marginTop: 10,
  },
  modalBackground: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
});
