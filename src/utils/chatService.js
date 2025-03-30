import firestore from '@react-native-firebase/firestore';

const db = firestore();
const chatsRef = db.collection('chats');

/**
 * Create or retrieve a single (1-on-1) chat between two users
 */
export const createOrGetSingleChat = async (uid1, uid2) => {
  const chatId = [uid1, uid2].sort().join('_');
  const chatDoc = chatsRef.doc(chatId);
  const snapshot = await chatDoc.get();

  if (!snapshot.exists) {
    await chatDoc.set({
      isGroup: false,
      members: [uid1, uid2],
      createdAt: Date.now(),
      updatedAt: Date.now(),
      lastMessage: {},
    });
  }

  return chatDoc.id;
};

/**
 * Create a group chat with an admin and multiple members
 */
export const createGroupChat = async (creatorId, memberIds, groupName) => {
  const newChatRef = await chatsRef.add({
    isGroup: true,
    admin: creatorId,
    groupName,
    members: [...new Set([creatorId, ...memberIds])],
    createdAt: Date.now(),
    updatedAt: Date.now(),
    lastMessage: {},
  });

  return newChatRef.id;
};

/**
 * Send a message (text, emoji, image, etc.)
 */
export const sendMessage = async ({
  chatId,
  senderId,
  text,
  emoji,
  imageUrl,
  type = 'text',
}) => {
  const message = {
    senderId,
    text: text || '',
    emoji: emoji || '',
    imageUrl: imageUrl || '',
    type, // 'text' | 'emoji' | 'image'
    timestamp: Date.now(),
  };

  const messageRef = chatsRef.doc(chatId).collection('messages').doc();
  await messageRef.set(message);

  await chatsRef.doc(chatId).update({
    lastMessage: {
      text: text || emoji || '📷 Image',
      timestamp: Date.now(),
    },
    updatedAt: Date.now(),
  });
};

/**
 * Listen for real-time updates to messages in a chat
 */
export const listenToMessages = (chatId, onUpdate) => {
  return chatsRef
    .doc(chatId)
    .collection('messages')
    .orderBy('timestamp', 'asc')
    .onSnapshot(snapshot => {
      const messages = snapshot.docs.map(doc => ({id: doc.id, ...doc.data()}));
      onUpdate(messages);
    });
};
