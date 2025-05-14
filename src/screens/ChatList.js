import React, {useEffect, useState, useContext, useCallback} from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Image,
  Modal,
  I18nManager,
} from 'react-native';
import firestore from '@react-native-firebase/firestore';
import {UserContext} from '../context/UserContext';
import {getUserById} from '../utils/firestore';
import {SafeAreaView} from 'react-native';
import {deleteChat} from '../utils/chatService';
import backIcon from '../assets/icons/goBackIcon.png';
import backRTLIcon from '../assets/icons/goBackRTLicon.png';
import plusIcon from '../assets/icons/plusIcon.png';
import AppIcon from '../components/AppIcon';
import {useTranslation} from 'react-i18next';
import {getFlexDirection, getTextStyle} from '../utils/locale';
const ChatList = ({navigation}) => {
  const {user} = useContext(UserContext);
  const [chats, setChats] = useState([]);
  const {t} = useTranslation();
  const [modalVisible, setModalVisible] = useState(false);
  const openStartModal = () => setModalVisible(true);
  const closeStartModal = () => setModalVisible(false);
  const navigateToChat = () => {
    closeStartModal();
    navigation.navigate('NewChat');
  };

  const navigateToGroup = () => {
    closeStartModal();
    navigation.navigate('CreateGroup');
  };
  useEffect(() => {
    if (!user) return;

    const unsubscribe = firestore()
      .collection('chats')
      .where('members', 'array-contains', user.id)
      .orderBy('updatedAt', 'desc')
      .onSnapshot(async snapshot => {
        const chatPromises = snapshot.docs.map(async doc => {
          const data = doc.data();
          let title = 'Community';
          let photoURL = null;

          if (!data.isGroup) {
            const otherUserId = data.members.find(id => id !== user.id);
            const otherUser = await getUserById(otherUserId);
            title = otherUser?.name || 'User';
            photoURL = otherUser?.profileImage || null;
          } else {
            title = data.groupName || t('ChatList.unnamed_community');
            photoURL = data.groupImage || null;
          }

          if (photoURL) Image.prefetch(photoURL);

          return {
            id: doc.id,
            title,
            lastMessage:
              data.lastMessage?.text || t('ChatList.no_messages_yet'),
            photoURL,
            unreadCount: data.unreadCount || 0,
          };
        });

        const chatData = await Promise.all(chatPromises);
        setChats(chatData);
      });

    return () => unsubscribe();
  }, [user]);

  const handleChatPress = useCallback(
    chat => {
      navigation.navigate('ChatRoom', {
        chatId: chat.id,
        chatName: chat.title,
      });
    },
    [navigation],
  );

  const handleLongPress = useCallback(chatId => {
    Alert.alert(t('ChatList.delete_chat'), t('ChatList.are_you_sure'), [
      {text: t('ChatList.cancel'), style: 'cancel'},
      {
        text: t('ChatList.delete'),
        style: 'destructive',
        onPress: () => deleteChat(chatId),
      },
    ]);
  }, []);

  const MemoizedChatItem = React.memo(({item}) => (
    <TouchableOpacity
      onPress={() => handleChatPress(item)}
      onLongPress={() => handleLongPress(item.id)}
      style={styles.chatItem}>
      <Image
        source={{uri: item.photoURL || 'https://via.placeholder.com/50'}}
        style={styles.chatProfileImage}
      />
      <View style={styles.chatTextBubble}>
        <Text style={[styles.chatTitle, getTextStyle()]}>{item.title}</Text>
        <Text style={[styles.lastMessage, getTextStyle()]}>
          {item.lastMessage}
        </Text>
      </View>
      {item.unreadCount > 0 && (
        <View style={styles.unreadBadge}>
          <Text style={[styles.unreadText, getTextStyle()]}>
            {item.unreadCount}
          </Text>
        </View>
      )}
    </TouchableOpacity>
  ));

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.navigate('Main')}
          style={styles.backButton}>
          <Image
            source={I18nManager.isRTL ? backRTLIcon : backIcon}
            style={styles.backIcon}
          />
        </TouchableOpacity>

        <View style={styles.centerSection}>
          <Image
            source={{uri: user.profileImage}}
            style={styles.profileImage}
          />
          <View>
            <Text style={[styles.welcomeText, getTextStyle()]}>
              {t('ChatList.welcome_back')}
            </Text>
            <Text style={[styles.userName, getTextStyle()]}>{user.name}</Text>
          </View>
        </View>

        <TouchableOpacity style={styles.plusIcon} onPress={openStartModal}>
          <AppIcon iconSource={plusIcon} size={32} color={'white'} />
        </TouchableOpacity>
      </View>
      <Modal
        animationType="slide"
        transparent
        visible={modalVisible}
        onRequestClose={closeStartModal}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={[styles.modalTitle, getTextStyle()]}>
              {t('ChatList.start_a_new')}
            </Text>
            <TouchableOpacity
              style={styles.modalButton}
              onPress={navigateToChat}>
              <Text style={[styles.modalButtonText, getTextStyle()]}>
                {t('ChatList.chat_with_someone')}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.modalButton}
              onPress={navigateToGroup}>
              <Text style={styles.modalButtonText}>
                {t('ChatList.create_a_community')}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={closeStartModal}>
              <Text style={[styles.modalCancelText, getTextStyle()]}>
                {t('ChatList.cancel')}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
      <FlatList
        data={chats}
        keyExtractor={item => item.id}
        renderItem={({item}) => <MemoizedChatItem item={item} />}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={getTextStyle()}>{t('ChatList.no_chats_yet')}</Text>
          </View>
        }
      />
    </SafeAreaView>
  );
};

export default ChatList;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    backgroundColor: '#F0F0F0',
    borderBottomWidth: 1,
    borderBottomColor: '#ddd',
    marginBottom: 32,
    justifyContent: 'space-between',
  },
  profileImage: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginEnd: 10,
  },
  welcomeText: {
    fontSize: 14,
    color: 'gray',
  },
  userName: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  chatButtons: {
    flexDirection: getFlexDirection('row'),
    gap: 8,
  },
  chatButton: {
    backgroundColor: '#C85D7C',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  chatButtonText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  chatItem: {
    flexDirection: getFlexDirection('row'),
    alignItems: 'center',
    padding: 12,
    marginHorizontal: 16,
    marginVertical: 6,
    borderRadius: 30,
    backgroundColor: '#F4EAEA',
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowOffset: {width: 0, height: 2},
    shadowRadius: 4,
    position: 'relative',
  },
  chatProfileImage: {
    width: 50,
    height: 50,
    borderRadius: 25,
    marginEnd: 12,
  },
  chatTextBubble: {
    borderRadius: 20,
    paddingVertical: 8,
    paddingHorizontal: 14,
    flex: 1,
  },
  chatTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#111',
  },
  lastMessage: {
    fontSize: 13,
    color: 'gray',
    marginTop: 2,
  },
  unreadBadge: {
    position: 'absolute',
    end: 15,
    top: 20,
    backgroundColor: '#C85D7C',
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  unreadText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  emptyContainer: {
    marginTop: 50,
    alignItems: 'center',
  },
  plusIcon: {
    borderRadius: 35,
    backgroundColor: '#C85D7C',
    justifyContent: 'center',
    alignItems: 'center',
    color: 'white',
    padding: 3,
  },
  backButton: {
    marginEnd: 10,
  },

  backIcon: {
    width: 22,
    height: 22,
    tintColor: '#000',
  },

  headerTextContainer: {
    flex: 1,
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    alignItems: 'center',
  },

  modalContent: {
    width: '80%',
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 10,
    alignItems: 'center',
  },

  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 20,
  },

  modalButton: {
    backgroundColor: '#C85D7C',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    marginVertical: 8,
    width: '100%',
    alignItems: 'center',
  },

  modalButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },

  modalCancelText: {
    marginTop: 16,
    color: '#C85D7C',
    fontSize: 16,
    fontWeight: '500',
  },
  centerSection: {
    flexDirection: getFlexDirection('row'),
    alignItems: 'center',
    gap: 10,
    flex: 1,
    justifyContent: 'center',
  },
});
