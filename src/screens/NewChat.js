import React, {useContext, useEffect, useState} from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
} from 'react-native';
import {UserContext} from '../context/UserContext';
import {getUserById} from '../utils/firestore';
import {createOrGetSingleChat} from '../utils/chatService';

const NewChat = ({navigation}) => {
  const {user} = useContext(UserContext);
  const [users, setUsers] = useState([]);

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

  const handleUserPress = async selectedUser => {
    console.log('🟡 Pressed user:', selectedUser.name);
    console.log(selectedUser.id);

    const chatId = await createOrGetSingleChat(user._user.uid, selectedUser.id);
    console.log('🟢 Created or got chatId:', chatId);

    if (chatId) {
      navigation.navigate('ChatRoom', {
        chatId,
        chatName: selectedUser.name,
      });
    } else {
      console.warn('❌ Failed to get or create chat');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <FlatList
        data={users}
        keyExtractor={item => item.id}
        renderItem={({item}) => (
          <TouchableOpacity
            style={styles.userItem}
            onPress={() => handleUserPress(item)}>
            <Text style={styles.userName}>{item.name}</Text>
          </TouchableOpacity>
        )}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text>No followers or following users yet.</Text>
          </View>
        }
      />
    </SafeAreaView>
  );
};

export default NewChat;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  userItem: {
    padding: 15,
    borderBottomColor: '#eee',
    borderBottomWidth: 1,
  },
  userName: {
    fontSize: 16,
  },
  empty: {
    marginTop: 50,
    alignItems: 'center',
  },
});
