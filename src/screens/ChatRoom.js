import React, {
  useEffect,
  useState,
  useContext,
  useMemo,
  useCallback,
} from 'react';
import {
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  View,
  Image,
  Modal,
} from 'react-native';
import firestore from '@react-native-firebase/firestore';
import {getUserById} from '../utils/firestore';
import {UserContext} from '../context/UserContext';
import {listenToMessages} from '../utils/chatService';
import MessageInput from '../components/MessageInput';
import MessageBubble from '../components/MessageBubble';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useNavigation} from '@react-navigation/native';
import backIcon from '../assets/icons/goBackIcon.png';
import {useTranslation} from 'react-i18next';
import {getTextStyle} from '../utils/locale';

const ChatRoom = ({route}) => {
  const {chatId, chatName} = route.params;
  const {user} = useContext(UserContext);
  const navigation = useNavigation();
  const [showModal, setShowModal] = useState(false);
  const [messages, setMessages] = useState([]);
  const [chat, setChat] = useState({});
  const [otherUser, setOtherUser] = useState(null);
  const [memberDetails, setMemberDetails] = useState([]);
  const [selectedImage, setSelectedImage] = useState(null);
  const {t} = useTranslation();
  const isOwnMessage = useCallback(senderId => senderId === user.id, [user.id]);
  useEffect(() => {
    const unsubscribe = listenToMessages(chatId, setMessages);
    return () => unsubscribe();
  }, [chatId]);
  // useEffect(() => {
  //   if (!chatId || !user?.id) return;

  //   const resetUnread = async () => {
  //     try {
  //       await firestore()
  //         .collection('chats')
  //         .doc(chatId)
  //         .update({
  //           [`unreadCounts.${user.id}`]: 0,
  //         });
  //     } catch (err) {
  //       console.error('❌ Failed to reset unread count:', err);
  //     }
  //   };

  //   resetUnread();
  // }, [chatId, user?.id]);
  useEffect(() => {
    if (!chatId || !user.id) return;

    const unsubscribe = firestore()
      .collection('chats')
      .doc(chatId)
      .onSnapshot(async doc => {
        const data = doc.data();
        setChat(data);

        if (data?.isGroup) {
          const fullMembers = await Promise.all(
            data.members.map(id => getUserById(id)),
          );
          setMemberDetails(fullMembers.filter(Boolean));
        } else if (data?.members?.length) {
          const otherId = data.members.find(id => id !== user.id);
          if (otherId) {
            const other = await getUserById(otherId);
            setOtherUser(other);
          }
        }
      });

    return () => unsubscribe();
  }, [chatId, user?.id]);

  const goToInfo = () => setShowModal(true);
  const isGroupChat = !!chat?.isGroup;
  const renderHeader = useMemo(() => {
    const imageSource = isGroupChat
      ? {uri: chat.groupImage || 'https://via.placeholder.com/40'}
      : {uri: otherUser?.profileImage || 'https://via.placeholder.com/40'};

    const title = isGroupChat
      ? chat.groupName || 'Community'
      : otherUser?.name || '...';

    return (
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}>
          <Image source={backIcon} style={styles.backIcon} />
        </TouchableOpacity>

        <TouchableOpacity style={styles.headerInfo} onPress={goToInfo}>
          <Image source={imageSource} style={styles.headerImage} />
          <Text style={[styles.headerTitle, getTextStyle()]}>{title}</Text>
        </TouchableOpacity>
      </View>
    );
  }, [chat, otherUser]);

  return (
    <SafeAreaView style={styles.safeArea}>
      {renderHeader}

      {selectedImage && (
        <Modal
          visible
          transparent
          onRequestClose={() => setSelectedImage(null)}>
          <TouchableOpacity
            style={{
              flex: 1,
              backgroundColor: 'rgba(0,0,0,0.9)',
              justifyContent: 'center',
              alignItems: 'center',
            }}
            onPress={() => setSelectedImage(null)}>
            <Image
              source={{uri: selectedImage}}
              style={{width: '90%', height: '80%', resizeMode: 'contain'}}
            />
          </TouchableOpacity>
        </Modal>
      )}

      <Modal
        visible={showModal}
        animationType="slide"
        transparent
        onRequestClose={() => setShowModal(false)}>
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPressOut={() => setShowModal(false)}>
          <View style={styles.modalContainer}>
            <TouchableOpacity activeOpacity={1} style={styles.modalContent}>
              {isGroupChat ? (
                <>
                  <TouchableOpacity
                    onPress={() => setShowModal(false)}
                    style={styles.modalClose}>
                    <Text style={[styles.modalCloseText, getTextStyle()]}>
                      ✕
                    </Text>
                  </TouchableOpacity>

                  <Image
                    source={{
                      uri: chat.groupImage || 'https://via.placeholder.com/100',
                    }}
                    style={styles.modalImage}
                  />
                  <Text style={[styles.modalTitle, getTextStyle()]}>
                    {chat.groupName}
                  </Text>

                  <FlatList
                    data={memberDetails}
                    keyExtractor={item => item.id}
                    style={{marginTop: 10, width: '100%'}}
                    contentContainerStyle={{paddingHorizontal: 8}}
                    renderItem={({item}) => {
                      const isAdmin = item.id === chat.admin;
                      return (
                        <TouchableOpacity
                          style={styles.memberItem}
                          onPress={() => {
                            setShowModal(false);
                            if (item.id === user.id) {
                              navigation.navigate('Main', {
                                screen: 'MyProfile',
                              });
                            } else {
                              navigation.navigate('Main', {
                                screen: 'Home',
                                params: {
                                  screen: 'UserProfile',
                                  params: {userId: item.id},
                                },
                              });
                            }
                          }}>
                          <Image
                            source={{
                              uri:
                                item.profileImage ||
                                'https://via.placeholder.com/50',
                            }}
                            style={styles.memberImage}
                          />
                          <Text style={[styles.memberName, getTextStyle()]}>
                            {item.name}
                            {item.id === user.id && (
                              <Text style={[styles.meBadge, getTextStyle()]}>
                                {' '}
                                • {t('ChatRoom.me')}
                              </Text>
                            )}
                            {item.id === chat.admin && (
                              <Text style={[styles.adminBadge, getTextStyle()]}>
                                {' '}
                                • {t('ChatRoom.admin')}
                              </Text>
                            )}
                          </Text>
                        </TouchableOpacity>
                      );
                    }}
                  />

                  {chat.admin === user.id && (
                    <TouchableOpacity
                      style={styles.editGroupButton}
                      onPress={() => {
                        setShowModal(false);
                        navigation.navigate('EditGroup', {chatId});
                      }}>
                      <Text style={[styles.editGroupText, getTextStyle()]}>
                        {t('ChatRoom.edit_community')}
                      </Text>
                    </TouchableOpacity>
                  )}
                </>
              ) : (
                <>
                  <TouchableOpacity
                    onPress={() => setShowModal(false)}
                    style={styles.modalClose}>
                    <Text style={[styles.modalCloseText, getTextStyle()]}>
                      ✕
                    </Text>
                  </TouchableOpacity>
                  <Image
                    source={{
                      uri:
                        otherUser?.profileImage ||
                        'https://via.placeholder.com/100',
                    }}
                    style={styles.modalImage}
                  />
                  <Text style={[styles.modalTitle, getTextStyle()]}>
                    {otherUser?.name}
                  </Text>
                  <Text style={[styles.modalSub]}>{otherUser?.country}</Text>
                  <Text style={[styles.modalBadge, getTextStyle()]}>
                    {otherUser?.type === 'professional'
                      ? 'Professional'
                      : 'Personal'}
                  </Text>
                  <TouchableOpacity
                    style={styles.goToButton}
                    onPress={() => {
                      setShowModal(false);
                      if (otherUser.id === user.id) {
                        navigation.navigate('Main', {
                          screen: 'MyProfile',
                        });
                      } else {
                        navigation.navigate('Main', {
                          screen: 'Home',
                          params: {
                            screen: 'UserProfile',
                            params: {userId: otherUser.id},
                          },
                        });
                      }
                    }}>
                    <Text style={[styles.goToText, getTextStyle()]}>
                      {t('ChatRoom.go_to_profile')}
                    </Text>
                  </TouchableOpacity>
                </>
              )}
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>

      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={10}>
        <FlatList
          data={messages}
          keyExtractor={item => item.id}
          renderItem={({item}) => (
            <MessageBubble
              message={item}
              isOwn={isOwnMessage(item.senderId)}
              chatId={chatId}
              isGroup={isGroupChat}
              adminId={chat.admin}
              onImagePress={uri => setSelectedImage(uri)}
            />
          )}
          contentContainerStyle={styles.messageList}
          keyboardShouldPersistTaps="handled"
        />

        <View style={styles.inputWrapper}>
          <MessageInput chatId={chatId} />
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default ChatRoom;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#fff',
  },
  container: {
    flex: 1,
  },
  messageList: {
    paddingHorizontal: 16,
    paddingBottom: 10,
    gap: 8,
    flexGrow: 1,
    justifyContent: 'flex-end',
  },
  inputWrapper: {
    paddingHorizontal: 16,
    paddingBottom: Platform.OS === 'ios' ? 16 : 8,
    backgroundColor: '#fff',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    backgroundColor: '#F9F9F9',
    justifyContent: 'center',
  },
  headerInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerImage: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginEnd: 12,
    marginStart: 12,
    backgroundColor: '#ccc',
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: '600',
    color: '#222',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContainer: {
    width: '85%',
    maxHeight: '80%',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
  },
  modalImage: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#ddd',
    marginBottom: 12,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  modalSub: {
    fontSize: 14,
    color: 'gray',
    marginBottom: 8,
  },
  modalBadge: {
    backgroundColor: '#C85D7C33',
    color: '#C85D7C',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    marginBottom: 16,
  },
  goToButton: {
    backgroundColor: '#C85D7C',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  goToText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  memberText: {
    fontSize: 14,
    color: '#444',
    marginBottom: 4,
  },
  modalClose: {
    position: 'absolute',
    top: 12,
    end: 12,
    zIndex: 10,
  },
  modalCloseText: {
    fontSize: 22,
    color: '#999',
  },
  memberImage: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#ccc',
    marginEnd: 10,
  },
  memberName: {
    fontSize: 15,
    fontWeight: '500',
    color: '#333',
  },
  meBadge: {
    color: '#666',
    fontSize: 13,
    fontWeight: '500',
  },
  adminBadge: {
    color: '#C85D7C',
    fontSize: 13,
    fontWeight: 'bold',
  },
  editGroupButton: {
    backgroundColor: '#C85D7C',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 12,
    alignSelf: 'center',
    marginTop: 16,
  },
  editGroupText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
  memberItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 16,
    backgroundColor: '#F4EAEA',
    marginBottom: 10,
    width: '100%',
  },
  backButton: {
    position: 'absolute',
    start: 14,
    zIndex: 10,
    padding: 4,
  },
  backIcon: {
    width: 22,
    height: 22,
    tintColor: '#000',
  },
});
