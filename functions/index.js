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
    const designId = event.params.designId;

    if (!before || !after) return;

    const beforeLikes = before.likedBy || [];
    const afterLikes = after.likedBy || [];

    // Only trigger when a new like is added
    if (afterLikes.length <= beforeLikes.length) return;

    const newLikerId = after.lastLikedBy;
    const designOwnerId = after.creatorId;

    if (!newLikerId || newLikerId === designOwnerId) return;

    // Debounce: skip if liked too recently
    const now = Date.now();
    const lastLikedAt = after.lastLikedAt || 0;
    if (now - lastLikedAt < 10_000) {
      logger.warn('⏳ Like was too soon — skipping notification.');
      return;
    }

    const db = getFirestore();
    const [ownerSnap, likerSnap] = await Promise.all([
      db.collection('users').doc(designOwnerId).get(),
      db.collection('users').doc(newLikerId).get(),
    ]);

    const fcmToken = ownerSnap.data()?.fcmToken;
    const likerName = likerSnap.data()?.userName || 'Someone';
    const designTitle = after.title || 'your design';

    if (!fcmToken) {
      logger.warn(`⚠️ No FCM token for user ${designOwnerId}`);
      return;
    }

    const payload = {
      notification: {
        title: 'New Like 💅',
        body: `${likerName} liked your design: ${designTitle}`,
      },
      data: {
        type: 'like',
        designId,
      },
    };

    try {
      const messagingResponse = await getMessaging().sendEachForMulticast({
        tokens: [fcmToken],
        notification: payload.notification,
        data: payload.data,
      });

      logger.info(
        `✅ FCM notification sent to ${designOwnerId}`,
        messagingResponse,
      );

      // Save in-app notification to Firestore
      await db
        .collection('users')
        .doc(designOwnerId)
        .collection('notifications')
        .add({
          type: 'like',
          designId,
          fromUserId: newLikerId,
          title: `${likerName} liked your design.`,
          read: false,
          timestamp: Date.now(),
        });

      // Update lastLikedAt on design doc (so next like is throttled)
      await db.collection('designs').doc(designId).update({
        lastLikedAt: now,
      });
    } catch (err) {
      logger.error('❌ Failed to send like notification:', err);
    }
  },
);
