import React, {useContext, useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  ScrollView,
  Modal,
  TextInput,
  Alert,
  Image,
} from 'react-native';
import {UserContext} from '../context/UserContext';
import Header from '../components/Header';
import EarthyEleganceDisplay from '../components/moodboards/EarthyEleganceDisplay';
import editIcon from '../assets/icons/editIcon.png';
import {launchImageLibrary} from 'react-native-image-picker';
import firestore from '@react-native-firebase/firestore';
import storage from '@react-native-firebase/storage';

const CARD_WIDTH = 360;
const CARD_HEIGHT = 540;

const SingleMoodboardScreen = ({route, navigation}) => {
  const {user} = useContext(UserContext);
  const {moodboard} = route.params || {};
  const isCreator = user?.id === moodboard?.userId;

  const [modalVisible, setModalVisible] = useState(false);
  const [editedTitle, setEditedTitle] = useState(moodboard?.title || '');
  const [images, setImages] = useState([...(moodboard?.images || [])]);

  const updateMoodboard = async () => {
    try {
      await firestore().collection('moodboards').doc(moodboard.id).update({
        title: editedTitle,
        images,
      });
      Alert.alert('Moodboard updated!');
      setModalVisible(false);
    } catch (e) {
      console.error('Update failed:', e);
      Alert.alert('Error updating moodboard');
    }
  };

  const deleteMoodboard = async () => {
    Alert.alert('Delete Moodboard', 'Are you sure?', [
      {text: 'Cancel', style: 'cancel'},
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await firestore()
              .collection('moodboards')
              .doc(moodboard.id)
              .delete();
            navigation.goBack();
          } catch (e) {
            console.error('Delete failed:', e);
            Alert.alert('Error deleting moodboard');
          }
        },
      },
    ]);
  };

  const replaceImage = async index => {
    const res = await launchImageLibrary({mediaType: 'photo'});
    if (!res.didCancel && res.assets?.[0]) {
      const file = res.assets[0];
      const ref = storage().ref(`moodboards/${moodboard.id}/img${index}.jpg`);
      await ref.putFile(file.uri);
      const url = await ref.getDownloadURL();

      const updated = [...images];
      updated[index] = url;
      setImages(updated);
    }
  };

  return (
    <View style={styles.container}>
      <Header />
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        {isCreator && (
          <TouchableOpacity
            style={styles.editBtn}
            onPress={() => navigation.navigate('EditMoodboard', {moodboard})}>
            <Image source={editIcon} style={{width: 24, height: 24}} />
          </TouchableOpacity>
        )}
        <View style={styles.centeredMoodboard}>
          <EarthyEleganceDisplay
            moodboard={{...moodboard, images}}
            onImagePress={index => isCreator && replaceImage(index)}
          />
        </View>
      </ScrollView>

      {/* Modal */}
      <Modal visible={modalVisible} animationType="slide" transparent>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Edit Moodboard</Text>
            <TextInput
              style={styles.input}
              value={editedTitle}
              onChangeText={setEditedTitle}
              placeholder="Enter title"
            />
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={styles.saveBtn}
                onPress={updateMoodboard}>
                <Text style={styles.saveText}>Save</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.deleteBtn}
                onPress={deleteMoodboard}>
                <Text style={styles.deleteText}>Delete</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.cancelBtn}
                onPress={() => setModalVisible(false)}>
                <Text style={styles.cancelText}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

export default SingleMoodboardScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  scrollContainer: {
    alignItems: 'center',
    paddingBottom: 40,
  },
  centeredMoodboard: {
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
    // marginTop: 20,
  },
  infoContainer: {
    paddingTop: 20,
    paddingHorizontal: 20,
    alignItems: 'center',
  },
  templateTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  creatorText: {
    fontSize: 16,
    fontWeight: '300',
    color: 'gray',
  },
  editBtn: {
    position: 'absolute',
    top: 10,
    right: 20,
    zIndex: 10,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    width: '80%',
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 20,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    padding: 10,
    marginBottom: 20,
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  saveBtn: {
    backgroundColor: '#4CAF50',
    padding: 10,
    borderRadius: 6,
  },
  deleteBtn: {
    backgroundColor: '#f44336',
    padding: 10,
    borderRadius: 6,
  },
  cancelBtn: {
    backgroundColor: '#ccc',
    padding: 10,
    borderRadius: 6,
  },
  saveText: {color: '#fff'},
  deleteText: {color: '#fff'},
  cancelText: {color: '#000'},
});
