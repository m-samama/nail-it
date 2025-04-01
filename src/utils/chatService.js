import firestore from '@react-native-firebase/firestore';

const db = firestore();
const chatsRef = db.collection('chats');

/**
 * Create or retrieve a single (1-on-1) chat between two users
 */
export const createOrGetSingleChat = async (uid1, uid2) => {
  const chatId = [uid1, uid2].sort().join('_');
  const chatDoc = chatsRef.doc(chatId);

  try {
    const snapshot = await chatDoc.get();

    if (!snapshot.exists) {
      await chatDoc.set({
        isGroup: false,
        members: [uid1, uid2],
        createdAt: firestore.FieldValue.serverTimestamp(),
        updatedAt: firestore.FieldValue.serverTimestamp(),
        lastMessage: {},
      });
    } else {
    }

    return chatId;
  } catch (error) {
    console.error('❌ Failed to create or get chat:', error);
    return null;
  }
};

/**
 * Create a group chat with an admin and multiple members
 */
export const createGroupChat = async (creatorId, memberIds, groupName) => {
  try {
    const fullMembers = [...new Set([creatorId, ...memberIds])];
    console.log('🔧 Creating group chat with:', fullMembers);

    const newChatRef = await chatsRef.add({
      isGroup: true,
      admin: creatorId,
      groupName,
      members: fullMembers,
      createdAt: firestore.FieldValue.serverTimestamp(),
      updatedAt: firestore.FieldValue.serverTimestamp(),
      lastMessage: {},
    });

    console.log('✅ Firestore group created:', newChatRef.id);
    return newChatRef.id;
  } catch (e) {
    console.error('❌ Error creating group chat:', e);
    return null;
  }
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
  console.log('📤 Sending message:', {
    chatId,
    senderId,
    text,
  });
  const message = {
    senderId,
    text: text || '',
    emoji: emoji || '',
    imageUrl: imageUrl || '',
    type, // 'text' | 'emoji' | 'image'
    timestamp: Date.now(),
  };
  console.log('📦 Message object to save:', message);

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

export const deleteMessage = async (chatId, messageId, userId) => {
  try {
    const chatDoc = await chatsRef.doc(chatId).get();
    const chatData = chatDoc.data();

    const messageRef = chatsRef
      .doc(chatId)
      .collection('messages')
      .doc(messageId);
    const messageSnap = await messageRef.get();

    if (!messageSnap.exists) throw new Error('Message does not exist');

    const messageData = messageSnap.data();

    const isGroup = chatData?.isGroup;
    const isAdmin = chatData?.admin === userId;
    const isSender = messageData?.senderId === userId;

    if (!isSender && (!isGroup || (isGroup && !isAdmin))) {
      throw new Error('Unauthorized to delete this message');
    }

    await messageRef.delete();
    console.log('✅ Message deleted');
  } catch (error) {
    console.error('❌ Error deleting message:', error);
  }
};
