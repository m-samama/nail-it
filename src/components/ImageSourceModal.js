// ImageSourceModal.js
import React from 'react';
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from 'react-native';
import {launchImageLibrary} from 'react-native-image-picker';
import {useNavigation} from '@react-navigation/native';
import generalStyles from '../assets/styles/generalStyles';
import {useTranslation} from 'react-i18next';
import {getTextStyle} from '../utils/locale';

const ImageSourceModal = ({visible, onClose, onSelect}) => {
  const navigation = useNavigation();
  const {t} = useTranslation();

  const handleGalleryPick = async () => {
    const options = {
      mediaType: 'photo',
      quality: 1,
    };

    try {
      const result = await launchImageLibrary(options);
      if (result.didCancel) return;
      if (result.errorMessage) {
        Alert.alert('Error', result.errorMessage);
        return;
      }
      const imageUri = result.assets?.[0]?.uri;
      if (imageUri) {
        onClose();
        onSelect(imageUri); // pass image back
      }
    } catch (err) {
      console.error('Gallery error:', err);
      Alert.alert('Unexpected Error', err.message);
    }
  };

  const handleDesignPick = () => {
    onClose();
    navigation.navigate('DesignPickerScreen', {
      onSelect: uri => onSelect(uri),
    });
  };

  return (
    <Modal visible={visible} transparent animationType="fade">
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
            onPress={handleGalleryPick}>
            <Text style={[styles.optionText, getTextStyle()]}>
              {t('UploadModal.choose_from_gallery')}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[generalStyles.button, generalStyles.buttonMain]}
            onPress={handleDesignPick}>
            <Text style={[styles.optionText, getTextStyle()]}>
              {t('UploadModal.choose_from_app')}
            </Text>
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    </Modal>
  );
};

export default ImageSourceModal;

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
