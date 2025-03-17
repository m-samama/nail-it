import React from 'react';
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  StyleSheet,
  PermissionsAndroid,
  Platform,
  Alert,
} from 'react-native';
import {launchCamera, launchImageLibrary} from 'react-native-image-picker';
import {useNavigation} from '@react-navigation/native';
import generalStyles from '../assets/styles/generalStyles';
import {check, request, PERMISSIONS, RESULTS} from 'react-native-permissions';

const UploadModal = ({visible, onClose}) => {
  const navigation = useNavigation();

  // ✅ Request Camera Permissions for Android
  const requestCameraPermission = async () => {
    if (Platform.OS === 'android') {
      try {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.CAMERA,
          {
            title: 'Camera Permission',
            message: 'Nail It needs access to your camera to take photos.',
            buttonNeutral: 'Ask Me Later',
            buttonNegative: 'Cancel',
            buttonPositive: 'OK',
          },
        );
        return granted === PermissionsAndroid.RESULTS.GRANTED;
      } catch (err) {
        console.warn(err);
        return false;
      }
    }
    return true;
  };

  // ✅ Handle Image Selection
  const checkPhotoLibraryPermission = async () => {
    if (Platform.OS === 'ios') {
      const result = await check(PERMISSIONS.IOS.PHOTO_LIBRARY);
      console.log('Photo Library Permission:', result); // ✅ Debug log

      if (result === RESULTS.GRANTED) return true;
      if (result === RESULTS.DENIED) {
        const requestResult = await request(PERMISSIONS.IOS.PHOTO_LIBRARY);
        return requestResult === RESULTS.GRANTED;
      }
      return false;
    }
    return true;
  };

  const checkCameraPermission = async () => {
    if (Platform.OS === 'ios') {
      const result = await check(PERMISSIONS.IOS.CAMERA);
      console.log('Camera Permission:', result); // ✅ Debug log

      if (result === RESULTS.GRANTED) return true;
      if (result === RESULTS.DENIED) {
        const requestResult = await request(PERMISSIONS.IOS.CAMERA);
        return requestResult === RESULTS.GRANTED;
      }
      return false;
    }
    return true;
  };

  const handleImagePick = async fromCamera => {
    console.log('Opening Image Picker...'); // ✅ Debug log

    let hasPermission;
    if (fromCamera) {
      hasPermission = await checkCameraPermission();
    } else {
      hasPermission = await checkPhotoLibraryPermission();
    }

    if (!hasPermission) {
      Alert.alert(
        'Permission Denied',
        'Please enable camera and photo permissions in Settings.',
      );
      return;
    }

    const options = {
      mediaType: 'photo',
      quality: 1,
      saveToPhotos: false, // ❌ Avoid iOS storage issue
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
        console.log('Image selected:', imageUri);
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
            <Text style={styles.optionText}>Choose from Gallery</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[generalStyles.button, generalStyles.buttonMain]}
            onPress={() => handleImagePick(true)}>
            <Text style={styles.optionText}>Take a Photo</Text>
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
    marginLeft: 10,
  },
});
