import firestore from '@react-native-firebase/firestore';
/**
 * Create a new user document in Firestore.
 * @param {string} userId - The Firebase Auth user ID.
 * @param {object} userData - The user data to store.
 * @returns {Promise<string>} A success message.
 */
const db = firestore();
export const createUserDocument = async (userId, userData) => {
  const userRef = db.collection('users').doc(userId);

  const defaultData = {
    name: '',
    type: 'personal',
    country: '',
    language: '',
    bio: '',
    profileImage: '',
    nailCrewFollowers: [],
    nailCrewFollowing: [],
    savedDesigns: [],
    myDesigns: [],
    createdAt: firestore.FieldValue.serverTimestamp(),
  };

  try {
    await userRef.set({...defaultData, ...userData});
    return 'User document created successfully';
  } catch (error) {
    throw new Error('Error creating user document: ' + error.message);
  }
};

export const updateUserHasSeenInstructions = async userId => {
  try {
    console.log(userId);
    const userRef = db.collection('users').doc(userId);
    console.log(userRef);
    await userRef.update({hasSeenInstructions: true});
    console.log('User hasSeenInstructions updated successfully!');
    return true;
  } catch (error) {
    console.error('Error updating user instructions status:', error);
    return false;
  }
};

export const updateUserProfile = async (userId, updatedData) => {
  try {
    await db.collection('users').doc(userId).update(updatedData);
    return {success: true, message: 'Profile updated successfully'};
  } catch (error) {
    console.error('Error updating profile:', error);
    return {success: false, message: error.message};
  }
};

export const getUserDocument = async userId => {
  const userRef = db.collection('users').doc(userId);
  try {
    const userDoc = await userRef.get();

    if (userDoc.exists) {
      return userDoc.data();
    } else {
      return null;
    }
  } catch (error) {
    console.error('[Firestore] Error fetching user document:', error);
    return null;
  }
};

export const getUserById = async userId => {
  try {
    const userRef = db.collection('users').doc(userId);
    const userSnap = await userRef.get();

    if (userSnap.exists) {
      return {id: userSnap.id, ...userSnap.data()};
    } else {
      console.error('❌ User not found:', userId);
      return null;
    }
  } catch (error) {
    console.error('🔥 Error fetching user profile:', error, 'for ID:', userId);
    return null;
  }
};

// 🔥 Follow another user
export const followUser = async (currentUserId, targetUserId) => {
  const currentUserRef = db.collection('users').doc(currentUserId);
  const targetUserRef = db.collection('users').doc(targetUserId);

  try {
    await db.runTransaction(async transaction => {
      const currentUserDoc = await transaction.get(currentUserRef);
      const targetUserDoc = await transaction.get(targetUserRef);

      if (!currentUserDoc.exists || !targetUserDoc.exists) {
        throw new Error('User not found');
      }

      const currentUserData = currentUserDoc.data();
      const targetUserData = targetUserDoc.data();

      // Prevent duplicate follows
      if (!currentUserData.nailCrewFollowing?.includes(targetUserId)) {
        transaction.update(currentUserRef, {
          nailCrewFollowing: firestore.FieldValue.arrayUnion(targetUserId),
        });
      }

      if (!targetUserData.nailCrewFollowers?.includes(currentUserId)) {
        transaction.update(targetUserRef, {
          nailCrewFollowers: firestore.FieldValue.arrayUnion(currentUserId),
        });
      }
    });

    console.log('User followed successfully!');
    return true;
  } catch (error) {
    console.error('Error following user:', error);
    return false;
  }
};

// 🔥 Unfollow another user using a transaction
export const unfollowUser = async (currentUserId, targetUserId) => {
  const currentUserRef = db.collection('users').doc(currentUserId);
  const targetUserRef = db.collection('users').doc(targetUserId);

  try {
    await db.runTransaction(async transaction => {
      const currentUserDoc = await transaction.get(currentUserRef);
      const targetUserDoc = await transaction.get(targetUserRef);

      if (!currentUserDoc.exists || !targetUserDoc.exists) {
        throw new Error('User not found');
      }

      const currentUserData = currentUserDoc.data();
      const targetUserData = targetUserDoc.data();

      // Prevent unnecessary writes
      if (currentUserData.nailCrewFollowing?.includes(targetUserId)) {
        transaction.update(currentUserRef, {
          nailCrewFollowing: firestore.FieldValue.arrayRemove(targetUserId),
        });
      }

      if (targetUserData.nailCrewFollowers?.includes(currentUserId)) {
        transaction.update(targetUserRef, {
          nailCrewFollowers: firestore.FieldValue.arrayRemove(currentUserId),
        });
      }
    });

    console.log('User unfollowed successfully!');
    return true;
  } catch (error) {
    console.error('Error unfollowing user:', error);
    return false;
  }
};
// ---------------------------------------------
// 🔥 Designs

export const createDesign = async designData => {
  try {
    if (!designData.creatorId) {
      throw new Error('Creator ID is missing. Cannot create design.');
    }

    const designsCollection = db.collection('designs');
    const docRef = await designsCollection.add({
      ...designData,
      createdAt: firestore.FieldValue.serverTimestamp(),
      likes: 0,
      likedBy: [],
    });

    return {id: docRef.id, ...designData, createdAt: new Date()};
  } catch (error) {
    console.error('Error creating design:', error);
    return null;
  }
};

export const getDesigns = async () => {
  try {
    const designsCollection = db.collection('designs');
    const querySnapshot = await designsCollection
      .orderBy('createdAt', 'desc')
      .get();
    return querySnapshot.docs.map(doc => ({id: doc.id, ...doc.data()}));
  } catch (error) {
    console.error('Error fetching designs:', error);
    return [];
  }
};

export const toggleLikeDesign = async (designId, userId) => {
  try {
    const designRef = db.collection('designs').doc(designId);
    const designSnap = await designRef.get();

    if (!designSnap.exists) {
      console.error('❌ Design not found.');
      return;
    }

    const designData = designSnap.data();
    const alreadyLiked = designData.likedBy?.includes(userId);

    let updatedLikedBy = Array.isArray(designData.likedBy)
      ? [...designData.likedBy]
      : [];

    if (alreadyLiked) {
      updatedLikedBy = updatedLikedBy.filter(id => id !== userId);
    } else {
      updatedLikedBy.push(userId);
    }

    const updateData = {
      likes: alreadyLiked ? designData.likes - 1 : designData.likes + 1,
      likedBy: updatedLikedBy, // ✅ Sending a raw array instead of arrayUnion
    };

    await designRef.update(updateData);
    return !alreadyLiked;
  } catch (error) {
    console.error('❌ Error toggling like:', error);
    return null;
  }
};

export const getDesignById = async designId => {
  try {
    const designRef = db.collection('designs').doc(designId);
    const designSnap = await designRef.get();

    if (designSnap.exists) {
      return {id: designSnap.id, ...designSnap.data()};
    } else {
      console.error('Design not found.');
      return null;
    }
  } catch (error) {
    console.error('Error fetching design:', error);
    return null;
  }
};

export const getUserUploadedDesigns = async userId => {
  try {
    if (!userId) {
      console.error('getUserUploadedDesigns: userId is invalid', userId);
      return [];
    }

    const designsCollection = db.collection('designs');
    const snapshot = await designsCollection
      .where('creatorId', '==', userId)
      .get();

    return snapshot.docs.map(doc => ({id: doc.id, ...doc.data()}));
  } catch (error) {
    console.error('Error fetching user designs:', error);
    return [];
  }
};

export const getSavedDesigns = async userId => {
  try {
    const userRef = db.collection('users').doc(userId);
    const userSnap = await userRef.get();

    if (!userSnap.exists) return [];

    const userData = userSnap.data();
    const designIds = userData.savedDesigns || [];

    if (designIds.length === 0) return [];

    const designsCollection = db.collection('designs');
    const designsSnap = await designsCollection
      .where(firestore.FieldPath.documentId(), 'in', designIds)
      .get();

    return designsSnap.docs.map(doc => ({id: doc.id, ...doc.data()}));
  } catch (error) {
    console.error('Error fetching saved designs:', error);
    return [];
  }
};

export const getLikedDesigns = async userId => {
  try {
    const snapshot = await db
      .collection('designs')
      .where('likedBy', 'array-contains', userId)
      .get();

    return snapshot.docs.map(doc => ({id: doc.id, ...doc.data()}));
  } catch (error) {
    console.error('❌ Error fetching liked designs:', error);
    return [];
  }
};

export const getViewedDesigns = async userId => {
  try {
    const snapshot = await firestore()
      .collection('users')
      .doc(userId)
      .collection('viewedDesigns')
      .orderBy('viewedAt', 'desc')
      .get();

    const designIds = snapshot.docs.map(doc => doc.data().designId);

    if (designIds.length === 0) return [];

    // Fetch real designs from designs collection
    const chunks = [];
    for (let i = 0; i < designIds.length; i += 10) {
      const chunk = designIds.slice(i, i + 10);
      const res = await firestore()
        .collection('designs')
        .where(firestore.FieldPath.documentId(), 'in', chunk)
        .get();

      chunks.push(...res.docs.map(doc => ({id: doc.id, ...doc.data()})));
    }

    return chunks;
  } catch (error) {
    console.error('Error fetching viewed designs:', error);
    return [];
  }
};

export const getUserGroupChats = async userId => {
  try {
    const snapshot = await firestore()
      .collection('chats')
      .where('isGroup', '==', true)
      .where('members', 'array-contains', userId)
      .get();

    return snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
    }));
  } catch (error) {
    console.error('Error fetching group chats:', error);
    return [];
  }
};

export const getFiltersByType = async type => {
  try {
    const snapshot = await firestore()
      .collection('filters')
      .where('type', '==', type)
      .get();

    return snapshot.docs.map(doc => ({id: doc.id, ...doc.data()}));
  } catch (error) {
    console.error('🔥 Error fetching filters:', error);
    return [];
  }
};

export const getMoodboardTemplates = async () => {
  try {
    const snapshot = await firestore().collection('moodboardTemplates').get();
    return snapshot.docs.map(doc => ({id: doc.id, ...doc.data()}));
  } catch (err) {
    console.error('Error fetching templates:', err);
    return [];
  }
};

export const getUserMoodboards = async userId => {
  try {
    const snapshot = await firestore()
      .collection('moodboards')
      .where('userId', '==', userId)
      .orderBy('createdAt', 'desc')
      .limit(1)
      .get();

    return snapshot.empty
      ? null
      : {id: snapshot.docs[0].id, ...snapshot.docs[0].data()};
  } catch (error) {
    console.error('Error fetching moodboards:', error);
    return null;
  }
};

export const getUserMoodboardsList = async userId => {
  try {
    const snapshot = await firestore()
      .collection('moodboards')
      .where('userId', '==', userId)
      .orderBy('createdAt', 'desc')
      .get();

    return snapshot.docs.map(doc => ({id: doc.id, ...doc.data()}));
  } catch (error) {
    console.error('Error fetching moodboards list:', error);
    return [];
  }
};

export const getUserMaker = async userId => {
  try {
    const userRef = db.collection('users').doc(userId);
    const userSnap = await userRef.get();

    if (userSnap.exists) {
      const userData = userSnap.data();
      const maker = userData?.lastNailMaker || null;

      if (maker) {
        return maker; // This should already be an object: { uid, name, etc. }
      } else {
        console.warn('⚠️ No lastNailMaker set for user:', userId);
        return null;
      }
    } else {
      console.error('❌ User not found:', userId);
      return null;
    }
  } catch (error) {
    console.error('🔥 Error fetching user profile:', error, 'for ID:', userId);
    return null;
  }
};

export const updateDesignTags = async (designId, tagsArray) => {
  await firestore().collection('designs').doc(designId).update({
    tags: tagsArray,
  });
};
