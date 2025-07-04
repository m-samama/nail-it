// firebase/firestore.js
import firestore from '@react-native-firebase/firestore';

const db = firestore();

// ---------------------------- USERS ----------------------------

export const createUserDocument = async (uid, userData) => {
  try {
    await firestore().collection('users').doc(uid).set(userData, {merge: true});
    return {success: true};
  } catch (err) {
    console.error('❌ Firestore write error:', err);
    return {success: false, message: err.message};
  }
};

export const updateUserHasSeenInstructions = async userId => {
  try {
    await db
      .collection('users')
      .doc(userId)
      .update({hasSeenInstructions: true});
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
  try {
    const userDoc = await db.collection('users').doc(userId).get();
    return userDoc.exists ? userDoc.data() : null;
  } catch (error) {
    console.error('[Firestore] Error fetching user document:', error);
    return null;
  }
};

const isValidUserDoc = doc => {
  return doc?.isProfileComplete === true;
};

export const getUserById = async userId => {
  try {
    const userDoc = await db.collection('users').doc(userId).get();
    const data = userDoc.data();

    console.log('🔍 Raw Firestore data:', data);
    console.log('🔒 isValidUserDoc:', isValidUserDoc(data));

    return userDoc.exists && isValidUserDoc(data)
      ? {id: userDoc.id, ...data}
      : null;
  } catch (error) {
    console.error('Error fetching user by ID:', error);
    return null;
  }
};

export const isUsernameTaken = async username => {
  try {
    const ref = db.collection('usernames').doc(username.trim().toLowerCase());
    const doc = await ref.get();
    return doc.exists;
  } catch (error) {
    console.error('🔥 isUsernameTaken error:', error);
    return false; // fail open if error
  }
};

export const createUsername = async (username, userId) => {
  try {
    const trimmed = username.trim().toLowerCase();
    const docRef = firestore().collection('usernames').doc(trimmed);
    const snapshot = await docRef.get();

    if (snapshot.exists()) {
      console.warn('⚠️ Username already exists');
      return false;
    }

    await docRef.set({uid: userId});
    console.log('✅ Username reserved successfully');
    return true;
  } catch (error) {
    console.error('🔥 createUsername error:', error);
    return false;
  }
};

export const followUser = async (currentUserId, targetUserId) => {
  const currentRef = db.collection('users').doc(currentUserId);
  const targetRef = db.collection('users').doc(targetUserId);

  try {
    await db.runTransaction(async tx => {
      const currentDoc = await tx.get(currentRef);
      const targetDoc = await tx.get(targetRef);
      if (!currentDoc.exists || !targetDoc.exists)
        throw new Error('User not found');

      if (!currentDoc.data().nailCrewFollowing?.includes(targetUserId)) {
        tx.update(currentRef, {
          nailCrewFollowing: firestore.FieldValue.arrayUnion(targetUserId),
        });
      }
      if (!targetDoc.data().nailCrewFollowers?.includes(currentUserId)) {
        tx.update(targetRef, {
          nailCrewFollowers: firestore.FieldValue.arrayUnion(currentUserId),
        });
      }
    });
    return true;
  } catch (error) {
    console.error('Error following user:', error);
    return false;
  }
};

export const unfollowUser = async (currentUserId, targetUserId) => {
  const currentRef = db.collection('users').doc(currentUserId);
  const targetRef = db.collection('users').doc(targetUserId);

  try {
    await db.runTransaction(async tx => {
      const currentDoc = await tx.get(currentRef);
      const targetDoc = await tx.get(targetRef);
      if (!currentDoc.exists || !targetDoc.exists)
        throw new Error('User not found');

      if (currentDoc.data().nailCrewFollowing?.includes(targetUserId)) {
        tx.update(currentRef, {
          nailCrewFollowing: firestore.FieldValue.arrayRemove(targetUserId),
        });
      }
      if (targetDoc.data().nailCrewFollowers?.includes(currentUserId)) {
        tx.update(targetRef, {
          nailCrewFollowers: firestore.FieldValue.arrayRemove(currentUserId),
        });
      }
    });
    return true;
  } catch (error) {
    console.error('Error unfollowing user:', error);
    return false;
  }
};

// ---------------------------- DESIGNS ----------------------------

export const createDesign = async designData => {
  try {
    if (!designData.creatorId) throw new Error('Missing creator ID');
    const ref = await db.collection('designs').add({
      ...designData,
      createdAt: firestore.FieldValue.serverTimestamp(),
      likes: 0,
      likedBy: [],
    });
    return {id: ref.id, ...designData};
  } catch (error) {
    console.error('Error creating design:', error);
    return null;
  }
};

export const getDesigns = async () => {
  try {
    const snap = await db
      .collection('designs')
      .orderBy('createdAt', 'desc')
      .get();
    return snap.docs.map(doc => ({
      id: doc.id,
      type: 'design',
      ...doc.data(),
    }));
  } catch (error) {
    console.error('Error fetching designs:', error);
    return [];
  }
};

export const getDesignById = async designId => {
  try {
    const doc = await db.collection('designs').doc(designId).get();
    return doc.exists ? {id: doc.id, ...doc.data()} : null;
  } catch (error) {
    console.error('Error fetching design:', error);
    return null;
  }
};

export const toggleLikeDesign = async (designId, userId) => {
  try {
    const ref = db.collection('designs').doc(designId);
    const snap = await ref.get();
    if (!snap.exists) return;

    const data = snap.data();
    const alreadyLiked = data.likedBy?.includes(userId);
    const newLikes = alreadyLiked ? data.likes - 1 : data.likes + 1;
    const updatedLikedBy = alreadyLiked
      ? data.likedBy.filter(id => id !== userId)
      : [...(data.likedBy || []), userId];

    await ref.update({
      likes: newLikes,
      likedBy: updatedLikedBy,
      lastLikedBy: alreadyLiked ? null : userId,
    });
    return !alreadyLiked;
  } catch (error) {
    console.error('Error toggling like:', error);
    return null;
  }
};

export const getUserUploadedDesigns = async userId => {
  try {
    const snap = await db
      .collection('designs')
      .where('creatorId', '==', userId)
      .get();
    return snap.docs.map(doc => ({id: doc.id, ...doc.data()}));
  } catch (error) {
    console.error('Error fetching uploaded designs:', error);
    return [];
  }
};

export const getSavedDesigns = async userId => {
  try {
    const userSnap = await db.collection('users').doc(userId).get();
    if (!userSnap.exists) return [];
    const ids = userSnap.data().savedDesigns || [];
    if (ids.length === 0) return [];

    const snap = await db
      .collection('designs')
      .where(firestore.FieldPath.documentId(), 'in', ids)
      .get();
    return snap.docs.map(doc => ({id: doc.id, ...doc.data()}));
  } catch (error) {
    console.error('Error fetching saved designs:', error);
    return [];
  }
};

export const getLikedDesigns = async userId => {
  try {
    const snap = await db
      .collection('designs')
      .where('likedBy', 'array-contains', userId)
      .get();
    return snap.docs.map(doc => ({id: doc.id, ...doc.data()}));
  } catch (error) {
    console.error('Error fetching liked designs:', error);
    return [];
  }
};

export const getViewedDesigns = async userId => {
  try {
    const viewedSnap = await db
      .collection('users')
      .doc(userId)
      .collection('viewedDesigns')
      .orderBy('viewedAt', 'desc')
      .get();

    const designIds = viewedSnap.docs.map(doc => doc.data().designId);
    if (designIds.length === 0) return [];

    const result = [];
    for (let i = 0; i < designIds.length; i += 10) {
      const chunk = designIds.slice(i, i + 10);
      const chunkSnap = await db
        .collection('designs')
        .where(firestore.FieldPath.documentId(), 'in', chunk)
        .get();
      result.push(...chunkSnap.docs.map(doc => ({id: doc.id, ...doc.data()})));
    }
    return result;
  } catch (error) {
    console.error('Error fetching viewed designs:', error);
    return [];
  }
};

// ---------------------------- CHATS ----------------------------

export const getUserGroupChats = async userId => {
  try {
    const snap = await db
      .collection('chats')
      .where('isGroup', '==', true)
      .where('members', 'array-contains', userId)
      .get();
    return snap.docs.map(doc => ({id: doc.id, ...doc.data()}));
  } catch (error) {
    console.error('Error fetching group chats:', error);
    return [];
  }
};

// ---------------------------- FILTERS ----------------------------

export const getFiltersByType = async type => {
  try {
    const snap = await db.collection('filters').where('type', '==', type).get();
    return snap.docs.map(doc => ({id: doc.id, ...doc.data()}));
  } catch (error) {
    console.error('Error fetching filters:', error);
    return [];
  }
};

export const getDesignFilters = async () => {
  try {
    const snap = await db
      .collection('designs')
      .limit(10)
      .orderBy('createdAt', 'desc')
      .get();
    return snap.docs.map(doc => ({id: doc.id, ...doc.data()}));
  } catch (error) {
    console.error('Error fetching designs:', error);
    return [];
  }
};

// ---------------------------- MOODBOARDS ----------------------------

export const getMoodboardTemplates = async () => {
  try {
    const snap = await db.collection('moodboardTemplates').get();
    return snap.docs.map(doc => ({id: doc.id, ...doc.data()}));
  } catch (error) {
    console.error('Error fetching moodboard templates:', error);
    return [];
  }
};

export const getUserMoodboards = async userId => {
  try {
    const snap = await db
      .collection('moodboards')
      .where('userId', '==', userId)
      .orderBy('createdAt', 'desc')
      .limit(1)
      .get();
    return snap.empty ? null : {id: snap.docs[0].id, ...snap.docs[0].data()};
  } catch (error) {
    console.error('Error fetching user moodboards:', error);
    return null;
  }
};

export const getUserMoodboardsList = async userId => {
  try {
    const snap = await db
      .collection('moodboards')
      .where('userId', '==', userId)
      .orderBy('createdAt', 'desc')
      .get();
    return snap.docs.map(doc => ({id: doc.id, ...doc.data()}));
  } catch (error) {
    console.error('Error fetching user moodboard list:', error);
    return [];
  }
};

export const getAllMoodboards = async () => {
  try {
    const snap = await db
      .collection('moodboards')
      .orderBy('createdAt', 'desc')
      .get();
    return snap.docs.map(doc => ({
      id: doc.id,
      type: 'moodboard',
      ...doc.data(),
    }));
  } catch (error) {
    console.error('Error fetching moodboards:', error);
    return [];
  }
};

export const toggleLikeMoodboard = async (moodboardId, userId) => {
  try {
    const ref = db.collection('moodboards').doc(moodboardId);
    const snap = await ref.get();
    if (!snap.exists) return;

    const data = snap.data();
    const alreadyLiked = data.likedBy?.includes(userId);
    const newLikes = alreadyLiked ? data.likes - 1 : data.likes + 1;
    const updatedLikedBy = alreadyLiked
      ? data.likedBy.filter(id => id !== userId)
      : [...(data.likedBy || []), userId];

    await ref.update({
      likes: newLikes,
      likedBy: updatedLikedBy,
      lastLikedBy: alreadyLiked ? null : userId,
    });

    return !alreadyLiked;
  } catch (error) {
    console.error('Error toggling like on moodboard:', error);
    return null;
  }
};
// ---------------------------- DESIGN TAGS ----------------------------

export const updateDesignTags = async (designId, tagsArray) => {
  try {
    await db.collection('designs').doc(designId).update({tags: tagsArray});
  } catch (error) {
    console.error('Error updating design tags:', error);
  }
};

// ---------------------------- Inactivity ----------------------------
export const updateUserActivity = async userId => {
  const now = new Date().toISOString();
  await firestore().collection('users').doc(userId).update({
    lastActive: now,
  });
};
