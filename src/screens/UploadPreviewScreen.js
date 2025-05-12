import React, {useState, useContext, useCallback, useMemo} from 'react';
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
import {useTranslation} from 'react-i18next';
import {getFlexDirection} from '../utils/locale';
const screenHeight = Dimensions.get('window').height;
const IMAGE_CONTAINER_HEIGHT = Math.min(
  600,
  Math.max(300, Math.round(screenHeight * 0.55)),
);

const UploadPreviewScreen = ({navigation}) => {
  const {user} = useContext(UserContext);
  const {
    params: {imageUri},
  } = useRoute();
  const [downloading, setDownloading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [designTitle, setDesignTitle] = useState('');
  const [uploadType, setUploadType] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [tagsInput, setTagsInput] = useState('');
  const insets = useSafeAreaInsets();
  const {t} = useTranslation();

  const triggerUpload = type => {
    setUploadType(type);
    setModalVisible(true);
  };

  const handleUpload = async () => {
    if (!designTitle.trim()) {
      alert(t('UploadPreview.please_enter_title'));
      return;
    }

    try {
      setModalVisible(false);
      setUploading(true);
      const isPrivate = uploadType === 'private';
      const userId = user.uid;

      const uploadedImageUrl = await uploadImageToStorage(imageUri, userId);

      const designData = {
        title: designTitle,
        imageUrl: uploadedImageUrl,
        creatorId: userId,
        creatorName: user.name,
        creatorCountry: user.country || 'Unknown',
        private: isPrivate,
        tags: Array.from(
          new Set(
            tagsInput
              .split(',')
              .map(tag =>
                tag
                  .replace(/^#/, '') // remove leading #
                  .replace(/[^\w\s-]/g, '') // keep letters, numbers, spaces, hyphens
                  .trim()
                  .toLowerCase(),
              )
              .filter(tag => tag.length > 0),
          ),
        ),
      };

      const newDesign = await createDesign(designData);

      if (newDesign) {
        alert(
          `${t('UploadPreview.design')} ${
            isPrivate
              ? t('UploadPreview.saved_to_profile')
              : t('UploadPreview.shared_to_inspirations')
          } ${t('UploadPreview.succesfully')}`,
        );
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
      setUploading(false);
    }
  };

  const ActionButton = useCallback(
    ({label, type}) => (
      <TouchableOpacity
        style={[
          generalStyles.button,
          generalStyles.buttonBlack,
          generalStyles.marginBtmSM,
          generalStyles.smallerButton,
        ]}
        onPress={() => triggerUpload(type)}>
        <Text style={generalStyles.buttonText}>{label}</Text>
      </TouchableOpacity>
    ),
    [],
  );

  return (
    <View style={styles.container}>
      {(downloading || uploading) && (
        <Modal transparent animationType="fade" visible>
          <View style={styles.modalBackground}>
            <View style={styles.modalContent}>
              <Spinner />
              <Text style={styles.loadingText}>
                {uploading
                  ? t('UploadPreview.uploading_design')
                  : t('UploadPreview.downloading_image')}
              </Text>
            </View>
          </View>
        </Modal>
      )}

      <View
        style={[styles.imageContainer, {maxHeight: IMAGE_CONTAINER_HEIGHT}]}>
        <Image source={{uri: imageUri}} style={styles.image} />
        <View style={styles.iconContainer}>
          {[whatsappIcon, facebookIcon, instagramIcon, downloadIcon].map(
            (icon, i) => (
              <TouchableOpacity
                key={i}
                style={styles.iconButton}
                onPress={() => alert('Action')}>
                <AppIcon
                  iconSource={icon}
                  size={20}
                  color={icon === downloadIcon ? 'white' : undefined}
                />
              </TouchableOpacity>
            ),
          )}
        </View>
      </View>

      <View
        style={[styles.buttonContainer, {paddingBottom: insets.bottom + 16}]}>
        <ActionButton
          label={t('UploadPreview.share_to_inspirations')}
          type="public"
        />
        <ActionButton
          label={t('UploadPreview.save_to_my_profile_only')}
          type="private"
        />
      </View>

      <Modal
        visible={modalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setModalVisible(false)}>
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>
              {t('UploadPreview.please_enter_title')}
            </Text>
            <TextInput
              style={styles.input}
              placeholder={t('UploadPreview.design_title')}
              placeholderTextColor="#aaa"
              value={designTitle}
              onChangeText={setDesignTitle}
            />
            <TextInput
              style={styles.input}
              placeholder={t('UploadPreview.enter_tags')}
              placeholderTextColor="#aaa"
              value={tagsInput}
              onChangeText={setTagsInput}
            />
            <TouchableOpacity style={styles.modalButton} onPress={handleUpload}>
              <Text style={styles.modalButtonText}>
                {t('UploadPreview.submit')}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.cancelButton}
              onPress={() => setModalVisible(false)}>
              <Text style={styles.cancelText}>{t('UploadPreview.cancel')}</Text>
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
    flexDirection: getFlexDirection('row'),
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
