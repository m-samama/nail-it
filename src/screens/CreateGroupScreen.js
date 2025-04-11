import React, {useContext, useEffect, useState} from 'react';
import {
  View,
  Text,
  FlatList,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  Image,
} from 'react-native';
import {UserContext} from '../context/UserContext';
import {getUserById} from '../utils/firestore';
import {createGroupChat} from '../utils/chatService';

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

      const usersData = await Promise.all(
        Array.from(allIds).map(uid => getUserById(uid)),
      );

      setUsers(usersData.filter(Boolean));
    };

    loadConnections();
  }, []);

  const toggleSelectUser = userId => {
    if (selectedUsers.includes(userId)) {
      setSelectedUsers(prev => prev.filter(id => id !== userId));
    } else {
      setSelectedUsers(prev => [...prev, userId]);
    }
  };

  const handleCreateGroup = async () => {
    if (!groupName.trim() || selectedUsers.length === 0) return;

    const chatId = await createGroupChat(
      user._user.uid,
      selectedUsers,
      groupName,
    );

    navigation.replace('ChatRoom', {
      chatId,
      chatName: groupName,
    });
  };

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Create New Community</Text>
      <TextInput
        placeholder="Enter Community name"
        value={groupName}
        onChangeText={setGroupName}
        style={styles.input}
      />

      <FlatList
        data={users}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.listContainer}
        renderItem={({item}) => {
          const isSelected = selectedUsers.includes(item.id);

          return (
            <TouchableOpacity
              onPress={() => toggleSelectUser(item.id)}
              style={[styles.chatItem, isSelected && styles.selectedItem]}>
              <Image
                source={{
                  uri: item.profileImage || 'https://via.placeholder.com/50',
                }}
                style={styles.chatProfileImage}
              />
              <View style={styles.chatTextBubble}>
                <Text style={styles.chatTitle}>{item.name}</Text>
                <Text style={styles.accountType}>
                  {item.type === 'professional' ? 'Pro Account' : 'Personal'}
                </Text>
              </View>
            </TouchableOpacity>
          );
        }}
      />

      <TouchableOpacity style={styles.createButton} onPress={handleCreateGroup}>
        <Text style={styles.createButtonText}>Create Community</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
};

export default CreateGroupScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    paddingHorizontal: 16,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    paddingTop: 20,
    marginBottom: 12,
    textAlign: 'center',
  },
  input: {
    borderColor: '#ccc',
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 16,
    marginBottom: 16,
    marginHorizontal: 20,
  },
  listContainer: {
    paddingBottom: 20,
  },
  chatItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    marginBottom: 10,
    borderRadius: 30,
    backgroundColor: '#F4EAEA',
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowOffset: {width: 0, height: 2},
    shadowRadius: 4,
    elevation: 1,
    marginHorizontal: 20,
  },
  selectedItem: {
    backgroundColor: '#EAD6DC',
    borderWidth: 1,
    borderColor: '#C85D7C',
  },
  chatProfileImage: {
    width: 50,
    height: 50,
    borderRadius: 25,
    marginRight: 12,
    backgroundColor: '#ccc',
  },
  chatTextBubble: {
    flex: 1,
  },
  chatTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#111',
  },
  accountType: {
    fontSize: 13,
    color: 'gray',
  },
  createButton: {
    backgroundColor: '#C85D7C',
    paddingVertical: 14,
    marginHorizontal: 20,
    marginTop: 16,
    marginBottom: 30,
    alignItems: 'center',
    borderRadius: 12,
  },
  createButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
});
