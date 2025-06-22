import {initializeApp} from 'firebase-admin/app';
import {getFirestore} from 'firebase-admin/firestore';
import {getMessaging} from 'firebase-admin/messaging';
import {onDocumentUpdated} from 'firebase-functions/v2/firestore';
import * as logger from 'firebase-functions/logger';

initializeApp();

export const notifyOnLike = onDocumentUpdated(
  'designs/{designId}',
  async event => {
    const designId = event.params.designId;
    logger.info(`⚡ notifyOnLike triggered for designId: ${designId}`);

    const before = event.data?.before?.data();
    const after = event.data?.after?.data();

    if (!before || !after) {
      logger.warn('⛔ Missing before/after snapshot data. Aborting.');
      return;
    }

    const beforeLikes = before.likedBy || [];
    const afterLikes = after.likedBy || [];

    logger.info(
      `👍 beforeLikes: ${beforeLikes.length}, afterLikes: ${afterLikes.length}`,
    );

    // Only trigger when a new like is added
    if (afterLikes.length <= beforeLikes.length) {
      logger.info('ℹ️ No new like detected. Skipping notification.');
      return;
    }

    const newLikerId = after.lastLikedBy;
    const designOwnerId = after.creatorId;
    logger.info(`👤 New liker: ${newLikerId}, Design owner: ${designOwnerId}`);

    if (!newLikerId) {
      logger.warn('⛔ No lastLikedBy found. Skipping.');
      return;
    }

    if (newLikerId === designOwnerId) {
      logger.info('🙅 Liker is the owner. No need to notify.');
      return;
    }

    const now = Date.now();
    const lastLikedAt = after.lastLikedAt || 0;
    logger.info(`🕒 Now: ${now}, lastLikedAt: ${lastLikedAt}`);

    if (now - lastLikedAt < 10_000) {
      logger.warn('⏳ Like was too soon — skipping notification.');
      return;
    }

    const db = getFirestore();
    logger.info('📦 Fetching user documents from Firestore...');

    const [ownerSnap, likerSnap] = await Promise.all([
      db.collection('users').doc(designOwnerId).get(),
      db.collection('users').doc(newLikerId).get(),
    ]);

    const fcmToken = ownerSnap.data()?.fcmToken;
    const likerName = likerSnap.data()?.userName || 'Someone';
    const designTitle = after.title || 'your design';

    logger.info(
      `📨 Will notify owner: ${designOwnerId} with token: ${fcmToken}`,
    );
    logger.info(
      `🎯 Message title: ${likerName} liked your design: ${designTitle}`,
    );

    if (!fcmToken) {
      logger.warn(`⚠️ No FCM token found for user ${designOwnerId}`);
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
      logger.info('🚀 Sending FCM notification...');
      const messagingResponse = await getMessaging().sendEachForMulticast({
        tokens: [fcmToken],
        notification: payload.notification,
        data: payload.data,
      });

      logger.info(
        `✅ FCM notification sent to ${designOwnerId}`,
        messagingResponse,
      );

      logger.info('📝 Writing in-app notification to Firestore...');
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
          timestamp: now,
        });

      logger.info('⏱️ Updating lastLikedAt on design doc...');
      await db.collection('designs').doc(designId).update({
        lastLikedAt: now,
      });

      logger.info('✅ All steps completed successfully.');
    } catch (err) {
      logger.error('❌ Failed during notification process:', err);
    }
  },
);
