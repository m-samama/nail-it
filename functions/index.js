import {initializeApp} from 'firebase-admin/app';
import {getFirestore} from 'firebase-admin/firestore';
import {getMessaging} from 'firebase-admin/messaging';
import {onDocumentUpdated} from 'firebase-functions/v2/firestore';
import * as logger from 'firebase-functions/logger';

initializeApp();

export const notifyOnLike = onDocumentUpdated(
  'designs/{designId}',
  async event => {
    const before = event.data?.before?.data();
    const after = event.data?.after?.data();

    if (!before || !after) return;

    const designId = event.params.designId;
    const beforeLikes = before.likedBy || [];
    const afterLikes = after.likedBy || [];

    if (afterLikes.length <= beforeLikes.length) return;

    const newLikerId = after.lastLikedBy;
    const designOwnerId = after.creatorId;

    if (!newLikerId || newLikerId === designOwnerId) return;

    const db = getFirestore();

    const [ownerSnap, likerSnap] = await Promise.all([
      db.collection('users').doc(designOwnerId).get(),
      db.collection('users').doc(newLikerId).get(),
    ]);

    const fcmToken = ownerSnap.data()?.fcmToken;
    const likerName = likerSnap.data()?.userName || 'Someone';

    if (!fcmToken) {
      logger.warn(`⚠️ No FCM token for user ${designOwnerId}`);
      return;
    }

    const payload = {
      notification: {
        title: 'New Like 💅',
        body: `${likerName} liked your design!`,
      },
      data: {
        type: 'like',
        designId,
      },
    };

    try {
      const response = await getMessaging().sendEachForMulticast({
        tokens: [fcmToken],
        notification: payload.notification,
        data: payload.data,
      });

      logger.info(`✅ Notification sent to ${designOwnerId}`, response);
    } catch (err) {
      logger.error('❌ Failed to send notification:', err);
    }
  },
);
