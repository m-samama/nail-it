import React from 'react';
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import generalStyles from '../assets/styles/generalStyles';
import {useTranslation} from 'react-i18next';
import {getTextStyle} from '../utils/locale';

const UploadFrameModal = ({visible, onClose, imageUri}) => {
  const navigation = useNavigation();
  const {t} = useTranslation();

  const handleConfirm = () => {
    if (!imageUri) {
      Alert.alert('Missing Image', 'No image provided to upload.');
      return;
    }

    onClose(); // Close modal before navigating
    navigation.navigate('Main', {
      screen: 'Home',
      params: {
        screen: 'UploadPreview',
        params: {imageUri},
      },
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
            onPress={handleConfirm}>
            <Text style={[styles.optionText, getTextStyle()]}>
              {t('UploadModal.use_this_frame')}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[generalStyles.button, generalStyles.buttonMain]}
            onPress={onClose}>
            <Text style={[styles.optionText, getTextStyle()]}>
              {t('UploadModal.cancel')}
            </Text>
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    </Modal>
  );
};

export default UploadFrameModal;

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
