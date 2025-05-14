import React from 'react';
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  StyleSheet,
  Alert,
  TextInput,
} from 'react-native';
import {launchCamera, launchImageLibrary} from 'react-native-image-picker';
import {useNavigation} from '@react-navigation/native';
import generalStyles from '../assets/styles/generalStyles';
import {PermissionsAndroid, Platform} from 'react-native';
// import {detectHandsOrNails} from '../utils/ml/detectHandsOrNails';
import {useTranslation} from 'react-i18next';
import {getTextStyle} from '../utils/locale';
const requestAndroidCameraPermission = async () => {
  if (Platform.OS === 'android') {
    try {
      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.CAMERA,
        {
          title: 'Camera Permission',
          message: 'We need access to your camera to take photos.',
          buttonNeutral: 'Ask Me Later',
          buttonNegative: 'Cancel',
          buttonPositive: 'OK',
        },
      );
      return granted === PermissionsAndroid.RESULTS.GRANTED;
    } catch (err) {
      console.warn('Permission error:', err);
      return false;
    }
  }
  return true;
};

const UploadModal = ({visible, onClose}) => {
  const navigation = useNavigation();
  const {t} = useTranslation();
  // ✅ Handle Image Selection

  const handleImagePick = async fromCamera => {
    if (fromCamera && Platform.OS === 'android') {
      const hasPermission = await requestAndroidCameraPermission();
      if (!hasPermission) {
        Alert.alert(
          t('UploadModal.permission_denied'),
          t('UploadModal.camera_required'),
        );
        return;
      }
    }

    const options = {
      mediaType: 'photo',
      quality: 1,
      saveToPhotos: false,
    };

    let result;
    try {
      result = fromCamera
        ? await launchCamera(options)
        : await launchImageLibrary(options);

      if (result.didCancel) {
        console.log('User cancelled image picker');
        return;
      }

      if (result.errorMessage) {
        console.error('Error:', result.errorMessage);
        Alert.alert('Error', `Image picker failed: ${result.errorMessage}`);
        return;
      }

      if (result.assets && result.assets.length > 0 && result.assets[0].uri) {
        const imageUri = result.assets[0].uri;

        // const valid = await detectHandsOrNails(imageUri);
        // if (!valid) {
        //   Alert.alert(
        //     'Invalid Image',
        //     'Please upload a photo clearly showing fingers or nails.',
        //   );
        //   return;
        // }
        onClose(); // ✅ Close the modal before navigation

        navigation.navigate('Main', {
          screen: 'Home',
          params: {
            screen: 'UploadPreview',
            params: {imageUri},
          },
        });
      }
    } catch (error) {
      console.error('Image pick error:', error);
      Alert.alert('Unexpected Error', `Error: ${error.message}`);
    }
  };

  return (
    <Modal visible={visible} transparent animationType="fade">
      {/* ✅ Close modal when clicking outside */}
      <TouchableOpacity
        style={styles.modalContainer}
        activeOpacity={1}
        onPress={onClose}>
        <View style={styles.modalContent}>
          <TouchableOpacity
            style={[
              generalStyles.button,
              generalStyles.buttonMain,
              generalStyles.marginBtmSM,
            ]}
            onPress={() => handleImagePick(false)}>
            <Text style={[styles.optionText, getTextStyle()]}>
              {t('UploadModal.choose_from_gallery')}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[generalStyles.button, generalStyles.buttonMain]}
            onPress={() => handleImagePick(true)}>
            <Text style={[styles.optionText, getTextStyle()]}>
              {t('UploadModal.take_a_photo')}
            </Text>
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    </Modal>
  );
};

export default UploadModal;

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  modalContent: {
    backgroundColor: 'white',
    paddingHorizontal: 40,
    paddingVertical: 60,
    borderRadius: 10,
    width: '80%',
    alignItems: 'center',
  },
  optionText: {
    fontSize: 16,
    color: 'white',
    marginStart: 10,
  },
});
