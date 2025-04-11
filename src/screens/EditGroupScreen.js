import React, {useState, useEffect, useContext} from 'react';
import {
  View,
  Text,
  TextInput,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Alert,
  SafeAreaView,
} from 'react-native';
import firestore from '@react-native-firebase/firestore';
import {UserContext} from '../context/UserContext';
import {getUserById} from '../utils/firestore';
import {useRoute, useNavigation} from '@react-navigation/native';
import {uploadFile} from '../utils/storage'; // Assumes same pattern
import {launchImageLibrary} from 'react-native-image-picker';
import {updateGroupImage} from '../utils/chatService';
import Spinner from '../components/Spinner';

const EditGroupScreen = () => {
  const {user} = useContext(UserContext);
  const navigation = useNavigation();
  const route = useRoute();
  const {chatId} = route.params;
  const [uploading, setUploading] = useState(false);
  const [groupName, setGroupName] = useState('');
  const [members, setMembers] = useState([]);
  const [allConnections, setAllConnections] = useState([]);

  useEffect(() => {
    const fetchGroup = async () => {
      const doc = await firestore().collection('chats').doc(chatId).get();
      const data = doc.data();
      if (!data || data.admin !== user._user.uid) {
        Alert.alert('Access Denied', 'You are not the admin of this group.');
        navigation.goBack();
        return;
      }

      setGroupName(data.groupName);
      const memberData = await Promise.all(
        data.members.map(uid => getUserById(uid)),
      );
      setMembers(memberData.filter(Boolean));
    };

    const fetchConnections = async () => {
      const allIds = new Set([
        ...(user?.nailCrewFollowers || []),
        ...(user?.nailCrewFollowing || []),
      ]);
      const users = await Promise.all(
        Array.from(allIds).map(uid => getUserById(uid)),
      );
      setAllConnections(users.filter(Boolean));
    };

    fetchGroup();
    fetchConnections();
  }, []);

  const updateGroup = async () => {
    await firestore()
      .collection('chats')
      .doc(chatId)
      .update({
        groupName,
        members: members.map(m => m.id),
      });
    navigation.goBack();
  };
  const handleImageChange = async () => {
    const result = await launchImageLibrary({mediaType: 'photo'});
    if (result?.assets?.length) {
      const uri = result.assets[0].uri;

      try {
        setUploading(true); // ⬅️ Start loader

        const imageUrl = await uploadFile(
          `group_images/${chatId}/${Date.now()}.jpg`,
          uri,
        );

        await updateGroupImage(chatId, imageUrl);
        Alert.alert('Success', 'Community image updated!');
      } catch (err) {
        console.error('❌ Failed to upload group image:', err);
        Alert.alert('Error', 'Failed to upload Community image.');
      } finally {
        setUploading(false); // ⬅️ End loader
      }
    }
  };
  const toggleMember = selectedUser => {
    const exists = members.find(m => m.id === selectedUser.id);
    if (exists) {
      // Prevent removing self
      if (selectedUser.id === user._user.uid) return;
      setMembers(prev => prev.filter(m => m.id !== selectedUser.id));
    } else {
      setMembers(prev => [...prev, selectedUser]);
    }
  };

  const clearMessages = () => {
    Alert.alert('Confirm', 'Erase all messages in this community?', [
      {text: 'Cancel'},
      {
        text: 'Erase',
        style: 'destructive',
        onPress: async () => {
          const messagesRef = firestore()
            .collection('chats')
            .doc(chatId)
            .collection('messages');

          const snapshot = await messagesRef.get();
          const batch = firestore().batch();

          snapshot.forEach(doc => batch.delete(doc.ref));
          await batch.commit();
          Alert.alert('Cleared', 'All messages erased.');
        },
      },
    ]);
  };
  if (uploading) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <Spinner />
        <Text style={styles.uploadingText}>Uploading image...</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Edit Community</Text>
      <TextInput
        value={groupName}
        onChangeText={setGroupName}
        placeholder="Community name"
        style={styles.input}
      />
      <Text style={styles.section}>Add/Remove Members</Text>
      <FlatList
        data={allConnections}
        keyExtractor={item => item.id}
        renderItem={({item}) => {
          const selected = members.find(m => m.id === item.id);
          return (
            <TouchableOpacity
              onPress={() => toggleMember(item)}
              style={[styles.userItem, selected && styles.selected]}>
              <Text>{item.name}</Text>
            </TouchableOpacity>
          );
        }}
      />
      <TouchableOpacity style={styles.uploadButton} onPress={handleImageChange}>
        <Text style={styles.uploadText}>Change Community Image</Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.button} onPress={updateGroup}>
        <Text style={styles.buttonText}>Save Changes</Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={[styles.button, {backgroundColor: '#d9534f'}]}
        onPress={clearMessages}>
        <Text style={styles.buttonText}>Clear Messages</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
};

export default EditGroupScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    paddingTop: 24,
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 16,
  },
  input: {
    marginHorizontal: 20,
    borderColor: '#ccc',
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 16,
    marginBottom: 20,
  },
  section: {
    fontWeight: 'bold',
    fontSize: 16,
    marginBottom: 10,
    marginHorizontal: 20,
  },
  userItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    marginHorizontal: 20,
    marginBottom: 10,
    borderRadius: 30,
    backgroundColor: '#F4EAEA',
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowOffset: {width: 0, height: 2},
    shadowRadius: 4,
    elevation: 1,
  },
  selected: {
    backgroundColor: '#EAD6DC',
    borderWidth: 1,
    borderColor: '#C85D7C',
  },
  button: {
    marginTop: 16,
    marginHorizontal: 20,
    padding: 14,
    backgroundColor: '#C85D7C',
    borderRadius: 12,
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
  uploadButton: {
    marginHorizontal: 20,
    marginTop: 20,
    paddingVertical: 12,
    backgroundColor: '#ddd',
    borderRadius: 12,
    alignItems: 'center',
  },
  uploadText: {
    fontWeight: 'bold',
    color: '#333',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
    paddingHorizontal: 20,
  },
  uploadingText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#C85D7C',
    marginTop: 12,
  },
});
