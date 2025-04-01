// screens/CreateGroupScreen.js
import React, {useContext, useEffect, useState} from 'react';
import {
  View,
  Text,
  FlatList,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
} from 'react-native';
import {UserContext} from '../context/UserContext';
import {getUserById} from '../utils/firestore';
import {createGroupChat} from '../utils/chatService';
import firestore from '@react-native-firebase/firestore';
const CreateGroupScreen = ({navigation}) => {
  const {user} = useContext(UserContext);
  const [groupName, setGroupName] = useState('');
  const [users, setUsers] = useState([]);
  const [selectedUsers, setSelectedUsers] = useState([]);

  useEffect(() => {
    const loadConnections = async () => {
      const allIds = new Set([
        ...(user?.nailCrewFollowers || []),
        ...(user?.nailCrewFollowing || []),
      ]);
      const validIds = Array.from(allIds).filter(Boolean); // Remove undefined/null

      const usersData = await Promise.all(
        validIds.map(async uid => {
          const user = await getUserById(uid);
          if (!user) console.warn('🚫 No user found for UID:', uid);
          return user;
        }),
      );

      setUsers(usersData.filter(Boolean));
    };
    loadConnections();
  }, []);

  const toggleSelectUser = userId => {
    if (selectedUsers.includes(userId)) {
      setSelectedUsers(selectedUsers.filter(id => id !== userId));
    } else {
      setSelectedUsers([...selectedUsers, userId]);
    }
  };

  const handleCreateGroup = async () => {
    if (!groupName.trim() || selectedUsers.length === 0) return;

    const chatId = await createGroupChat(
      user._user.uid,
      selectedUsers,
      groupName,
    );

    navigation.navigate('ChatRoom', {
      chatId,
      chatName: groupName,
    });
  };

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Create New Group</Text>
      <TextInput
        placeholder="Group Name"
        value={groupName}
        onChangeText={setGroupName}
        style={styles.input}
      />
      <FlatList
        data={users}
        keyExtractor={item => item.id}
        renderItem={({item}) => (
          <TouchableOpacity
            style={[
              styles.userItem,
              selectedUsers.includes(item.id) && styles.selected,
            ]}
            onPress={() => toggleSelectUser(item.id)}>
            <Text style={styles.userName}>{item.name}</Text>
          </TouchableOpacity>
        )}
      />
      <TouchableOpacity style={styles.createButton} onPress={handleCreateGroup}>
        <Text style={styles.createButtonText}>Create Group</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
};

export default CreateGroupScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: '#fff',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  input: {
    borderColor: '#ccc',
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginBottom: 16,
  },
  userItem: {
    padding: 12,
    borderBottomColor: '#eee',
    borderBottomWidth: 1,
  },
  selected: {
    backgroundColor: '#C85D7C22',
  },
  userName: {
    fontSize: 16,
  },
  createButton: {
    backgroundColor: '#C85D7C',
    padding: 14,
    alignItems: 'center',
    borderRadius: 8,
    marginTop: 20,
  },
  createButtonText: {
    color: '#fff',
    fontWeight: 'bold',
  },
});
