import React from 'react';
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Platform,
} from 'react-native';
import {launchCamera, launchImageLibrary} from 'react-native-image-picker';
import {useNavigation} from '@react-navigation/native';
import generalStyles from '../assets/styles/generalStyles';
import {useTranslation} from 'react-i18next';
import {getTextStyle} from '../utils/locale';

const SourceModal = ({visible, onClose}) => {
  const navigation = useNavigation();
  const {t} = useTranslation();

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
            onPress={() => alert('woot')}>
            <Text style={[styles.optionText, getTextStyle()]}>
              {t('UploadModal.choose_from_gallery')}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[generalStyles.button, generalStyles.buttonMain]}
            onPress={() => alert('woot')}>
            <Text style={[styles.optionText, getTextStyle()]}>
              {t('UploadModal.take_a_photo')}
            </Text>
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    </Modal>
  );
};

export default SourceModal;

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
