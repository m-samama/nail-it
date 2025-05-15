import React, {
  useState,
  useEffect,
  useContext,
  useCallback,
  useMemo,
} from 'react';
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
import {uploadFile} from '../utils/storage';
import {launchImageLibrary} from 'react-native-image-picker';
import {updateGroupImage} from '../utils/chatService';
import Spinner from '../components/Spinner';
import Header from '../components/Header';
import SearchBar from '../components/SearchBar'; // ✅ Reuse existing
import {useTranslation} from 'react-i18next';
import {getFlexDirection, getTextStyle} from '../utils/locale';
const EditGroupScreen = () => {
  const {user} = useContext(UserContext);
  const navigation = useNavigation();
  const route = useRoute();
  const {chatId} = route.params;
  const [uploading, setUploading] = useState(false);
  const [groupName, setGroupName] = useState('');
  const [members, setMembers] = useState([]);
  const [allConnections, setAllConnections] = useState([]);
  const {t} = useTranslation();
  useEffect(() => {
    const fetchGroup = async () => {
      const doc = await firestore().collection('chats').doc(chatId).get();
      const data = doc.data();
      if (!data || data.admin !== user.id) {
        Alert.alert(
          t('EditGroupScreen.access_denied'),
          t('EditGroupScreen.you_are_not_the_admin_of_this_group'),
        );
        navigation.goBack();
        return;
      }
      setGroupName(data.groupName);
      const memberData = await Promise.all(
        data.members.map(id => getUserById(id)),
      );
      setMembers(memberData.filter(Boolean));
    };

    const fetchConnections = async () => {
      const allIds = new Set([
        ...(user?.nailCrewFollowers || []),
        ...(user?.nailCrewFollowing || []),
      ]);
      const users = await Promise.all(
        Array.from(allIds).map(id => getUserById(id)),
      );
      setAllConnections(users.filter(Boolean));
    };

    fetchGroup();
    fetchConnections();
  }, [chatId, navigation, user]);

  const toggleMember = useCallback(
    selectedUser => {
      setMembers(prev => {
        const exists = prev.find(m => m.id === selectedUser.id);
        if (exists) {
          return selectedUser.id === user.id
            ? prev
            : prev.filter(m => m.id !== selectedUser.id);
        } else {
          return [...prev, selectedUser];
        }
      });
    },
    [user.id],
  );

  const addMemberFromSearch = useCallback(
    async userId => {
      const alreadyMember = members.find(m => m.id === userId);
      if (!alreadyMember) {
        const newUser = await getUserById(userId);
        if (newUser) {
          setMembers(prev => [...prev, {id: userId, ...newUser}]);
        }
      } else {
        setMembers(prev => prev.filter(m => m.id !== userId));
      }
    },
    [members],
  );

  const updateGroup = useCallback(async () => {
    await firestore()
      .collection('chats')
      .doc(chatId)
      .update({
        groupName,
        members: members.map(m => m.id),
      });
    navigation.goBack();
  }, [chatId, groupName, members, navigation]);

  const handleImageChange = useCallback(async () => {
    const result = await launchImageLibrary({mediaType: 'photo'});
    if (result?.assets?.length) {
      const uri = result.assets[0].uri;
      try {
        setUploading(true);
        const imageUrl = await uploadFile(
          `group_images/${chatId}/${Date.now()}.jpg`,
          uri,
        );
        await updateGroupImage(chatId, imageUrl);
        Alert.alert(
          t('EditGroupScreen.success'),
          t('EditGroupScreen.community_image_updated'),
        );
      } catch (err) {
        console.error('❌ Failed to upload group image:', err);
        Alert.alert('Error', 'Failed to upload Community image.');
      } finally {
        setUploading(false);
      }
    }
  }, [chatId]);

  const clearMessages = useCallback(() => {
    Alert.alert(
      t('EditGroupScreen.confirm'),
      t('EditGroupScreen.erase_all_images_in_this_community'),
      [
        {text: t('EditGroupScreen.cancel')},
        {
          text: t('EditGroupScreen.erase'),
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
            Alert.alert(
              t('EditGroupScreen.cleared'),
              t('EditGroupScreen.all_messages_erased'),
            );
          },
        },
      ],
    );
  }, [chatId]);

  const memoizedConnections = useMemo(() => {
    const combined = [...allConnections];
    const existingIds = new Set(combined.map(u => u.id));
    members.forEach(m => {
      if (!existingIds.has(m.id)) {
        combined.push(m);
      }
    });
    return combined.filter(u => u.id !== user.id);
  }, [allConnections, members, user.id]);

  if (uploading) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <Spinner />
        <Text style={[styles.uploadingText, getTextStyle()]}>
          {t('EditGroupScreen.uploading_image')}
        </Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <Header />
      <TextInput
        value={groupName}
        onChangeText={setGroupName}
        placeholder={t('EditGroupScreen.community_name')}
        style={[styles.input, getTextStyle()]}
      />
      <SearchBar onUserSelect={addMemberFromSearch} mode={'user'} />
      <Text style={[styles.section, getTextStyle()]}>
        {t('EditGroupScreen.add_remove_members')}
      </Text>
      <FlatList
        data={memoizedConnections}
        keyExtractor={item => item.id}
        renderItem={({item}) => {
          const selected = members.find(m => m.id === item.id);
          return (
            <TouchableOpacity
              onPress={() => toggleMember(item)}
              style={[styles.userItem, selected && styles.selected]}>
              <Text>{[item.name, getTextStyle()]}</Text>
            </TouchableOpacity>
          );
        }}
      />
      <TouchableOpacity style={styles.uploadButton} onPress={handleImageChange}>
        <Text style={[styles.uploadText, getTextStyle()]}>
          {t('EditGroupScreen.change_community_image')}
        </Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.button} onPress={updateGroup}>
        <Text style={[styles.buttonText, getTextStyle()]}>
          {t('EditGroupScreen.save_changes')}
        </Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={[styles.button, {backgroundColor: '#d9534f'}]}
        onPress={clearMessages}>
        <Text style={[styles.buttonText, getTextStyle()]}>
          {t('EditGroupScreen.clear_messages')}
        </Text>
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
    paddingBottom: 24,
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
    flexDirection: getFlexDirection('row'),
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
