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
    await chatDoc.set(
      {
        isGroup: false,
        members: [uid1, uid2],
        createdAt: firestore.FieldValue.serverTimestamp(),
        updatedAt: firestore.FieldValue.serverTimestamp(),
        lastMessage: {},
      },
      {merge: false},
    ); // overwrite if exists, safe with deterministic ID

    return chatId;
  } catch (error) {
    if (error.code === 'already-exists') {
      return chatId;
    }

    console.error('❌ Failed to create or get chat:', error);
    return null;
  }
};

/**
 * Create a group chat with an admin and multiple members
 */
export const createGroupChat = async (
  creatorId,
  memberIds,
  groupName,
  groupImageUrl,
) => {
  try {
    const fullMembers = [...new Set([creatorId, ...memberIds])];
    console.log('🔧 Creating group chat with:', fullMembers);

    const newChatRef = await chatsRef.add({
      isGroup: true,
      admin: creatorId,
      groupName,
      groupImage: groupImageUrl || null, // 👈 Save the random group image URL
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
  profileImage = '',
}) => {
  const message = {
    senderId,
    text: text || '',
    emoji: emoji || '',
    imageUrl: imageUrl || '',
    type,
    profileImage,
    timestamp: firestore.FieldValue.serverTimestamp(),
  };

  const chatDocRef = chatsRef.doc(chatId);
  const chatDocSnap = await chatDocRef.get();
  const chatData = chatDocSnap.data();
  const recipients = chatData?.members?.filter(id => id !== senderId) || [];

  const messageRef = chatDocRef.collection('messages').doc();
  await messageRef.set(message);

  // Prepare unreadCounts increment
  const unreadUpdate = {};
  recipients.forEach(uid => {
    unreadUpdate[`unreadCounts.${uid}`] = firestore.FieldValue.increment(1);
  });

  await chatDocRef.update({
    ...unreadUpdate,
    lastMessage: {
      text: text || emoji || '📷 Image',
      timestamp: firestore.FieldValue.serverTimestamp(),
    },
    updatedAt: firestore.FieldValue.serverTimestamp(),
  });
};

/**
 * Listen for real-time updates to messages in a chat
 */
export const listenToMessages = (chatId, onUpdate, onError) => {
  return chatsRef
    .doc(chatId)
    .collection('messages')
    .orderBy('timestamp', 'asc')
    .onSnapshot(
      snapshot => {
        const messages = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data(),
        }));
        onUpdate(messages);
      },
      error => {
        console.error('🔥 Firestore snapshot error:', error);
        onError?.(error);
      },
    );
};

export const deleteMessage = async (chatId, messageId) => {
  try {
    const messageRef = chatsRef
      .doc(chatId)
      .collection('messages')
      .doc(messageId);
    await messageRef.delete();
    console.log('✅ Message deleted');

    // After deleting, fetch the latest message (new last message)
    const messagesSnap = await chatsRef
      .doc(chatId)
      .collection('messages')
      .orderBy('timestamp', 'desc')
      .limit(1)
      .get();

    if (!messagesSnap.empty) {
      const lastMsg = messagesSnap.docs[0].data();
      await chatsRef.doc(chatId).update({
        lastMessage: {
          text: lastMsg.text || lastMsg.emoji || '📷 Image',
          timestamp: lastMsg.timestamp,
        },
        updatedAt: firestore.FieldValue.serverTimestamp(),
      });
    } else {
      // No messages left, clear the lastMessage field
      await chatsRef.doc(chatId).update({
        lastMessage: {},
        updatedAt: firestore.FieldValue.serverTimestamp(),
      });
    }
  } catch (error) {
    console.error(
      '❌ Error deleting message and updating last message:',
      error,
    );
  }
};

export const deleteChat = async chatId => {
  try {
    const chatRef = chatsRef.doc(chatId);

    // Delete all messages in the subcollection
    const messagesSnap = await chatRef.collection('messages').get();
    const batch = firestore().batch();

    messagesSnap.forEach(doc => {
      batch.delete(doc.ref);
    });

    // Delete the chat document
    batch.delete(chatRef);

    await batch.commit();
    console.log('✅ Chat and all messages deleted');
  } catch (error) {
    console.error('❌ Failed to delete chat:', error);
  }
};

export const updateGroupImage = async (chatId, imageUrl) => {
  await chatsRef.doc(chatId).update({
    groupImage: imageUrl,
    updatedAt: firestore.FieldValue.serverTimestamp(),
  });
};

export const markMessagesAsRead = async (chatId, userId) => {
  try {
    await chatsRef.doc(chatId).update({
      [`unreadCounts.${userId}`]: 0,
      [`lastReadTimestamps.${userId}`]: firestore.FieldValue.serverTimestamp(),
    });
  } catch (error) {
    console.error('❌ Error marking messages as read:', error);
  }
};
