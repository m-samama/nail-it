import {initializeApp} from 'firebase-admin/app';
import {getFirestore} from 'firebase-admin/firestore';
import {getMessaging} from 'firebase-admin/messaging';
import {onDocumentUpdated} from 'firebase-functions/v2/firestore';
import * as logger from 'firebase-functions/logger';
import {onCall} from 'firebase-functions/v2/https';
import {onDocumentCreated} from 'firebase-functions/v2/firestore';
import {onSchedule} from 'firebase-functions/v2/scheduler';
initializeApp();
export const sendTestNotification = onCall(async request => {
  const {token} = request.data;

  if (!token) {
    throw new Error('❌ Missing FCM token');
  }

  const payload = {
    notification: {
      title: '🚀 Test Notification',
      body: 'This is a live test via Cloud Function!',
    },
    data: {
      type: 'test',
    },
    android: {
      notification: {
        channelId: 'default',
      },
    },
  };

  try {
    const response = await getMessaging().send({
      token,
      notification: payload.notification,
      data: payload.data,
      android: payload.android,
    });

    return {success: true, messageId: response};
  } catch (error) {
    console.error('❌ Failed to send FCM:', error);
    return {success: false, error: error.message};
  }
});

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

export const notifyOnNewMessage = onDocumentCreated(
  'chats/{chatId}/messages/{messageId}',
  async event => {
    const message = event.data?.data();
    const chatId = event.params.chatId;
    const messageId = event.params.messageId;

    if (!message) {
      logger.warn('📭 No message data. Skipping.');
      return;
    }

    const {senderId, text, type} = message;
    const db = getFirestore();

    logger.info(`📨 New message in chat ${chatId}: ${messageId}`);

    // Get chat metadata
    const chatSnap = await db.collection('chats').doc(chatId).get();
    const chatData = chatSnap.data();
    const members = chatData?.members || [];
    const groupName = chatData?.groupName || null;

    // Determine recipient UIDs (excluding sender)
    const recipientIds = members.filter(uid => uid !== senderId);

    // Get sender data
    const senderSnap = await db.collection('users').doc(senderId).get();
    const senderName = senderSnap.data()?.userName || 'Someone';
    const senderFcmToken = senderSnap.data()?.fcmToken || null;

    // Prep token map
    const tokenMap = new Map();

    for (const uid of recipientIds) {
      const userSnap = await db.collection('users').doc(uid).get();
      const fcmToken = userSnap.data()?.fcmToken;

      if (!fcmToken) {
        logger.warn(`⚠️ No FCM token for user ${uid}`);
        continue;
      }

      if (fcmToken === senderFcmToken) {
        logger.info(`🙅 Skipping token shared with sender: ${fcmToken}`);
        continue;
      }

      if (!tokenMap.has(fcmToken)) {
        logger.info(`📲 Will notify ${uid} (token: ${fcmToken})`);
        tokenMap.set(fcmToken, uid);
      } else {
        logger.info(`🔁 Skipping duplicate token for ${uid}`);
      }
    }

    const isGroup = chatData?.isGroup === true;

    const title = isGroup
      ? `📣 New message in ${groupName} from ${senderName}`
      : `💬 New message from ${senderName}`;

    const body =
      type === 'image'
        ? isGroup
          ? `${senderName} sent an image`
          : '📷 Image'
        : text || 'You have a new message';

    const messages = Array.from(tokenMap.entries()).map(([token, userId]) => ({
      token,
      notification: {
        title,
        body,
      },
      data: {
        type: 'chat',
        chatId,
      },
      android: {
        notification: {
          channelId: 'default',
        },
      },
    }));

    try {
      logger.info(`🚀 Sending ${messages.length} notifications...`);
      const results = await Promise.all(
        messages.map(msg => getMessaging().send(msg)),
      );
      logger.info('✅ Notifications sent:', results);
    } catch (err) {
      logger.error('❌ Failed to send notifications:', err);
    }
  },
);

export const notifyInactiveUsers = onSchedule('every 24 hours', async event => {
  const db = getFirestore();
  const now = Date.now();
  const twoDaysAgo = now - 2 * 24 * 60 * 60 * 1000;

  try {
    const usersSnap = await db.collection('users').get();
    const inactiveUsers = [];

    for (const doc of usersSnap.docs) {
      const user = doc.data();
      const userId = doc.id;

      const lastActive = user.lastActive || 0;
      const fcmToken = user.fcmToken;

      if (lastActive < twoDaysAgo && fcmToken) {
        inactiveUsers.push({userId, fcmToken});
      }
    }

    if (inactiveUsers.length === 0) {
      logger.info('🎉 No inactive users found.');
      return;
    }

    const title = '👀 We miss you (and your nails)!';
    const body = 'Pop back in and catch up on the latest inspo';

    const notifications = inactiveUsers.map(({fcmToken, userId}) => {
      logger.info(`📲 Sending inactivity ping to ${userId}`);
      return getMessaging().send({
        token: fcmToken,
        notification: {title, body},
        data: {
          type: 'inactivity',
        },
        android: {
          notification: {
            channelId: 'default',
          },
        },
      });
    });

    await Promise.all(notifications);
    logger.info(`✅ Sent ${inactiveUsers.length} inactivity notifications`);
  } catch (err) {
    logger.error('❌ Failed to notify inactive users:', err);
  }
});

export const sendAppointmentReminders = onSchedule(
  'every 1 hours',
  async event => {
    const db = getFirestore();
    const now = Date.now();
    const today = new Date().toISOString().split('T')[0]; // e.g., "2025-07-02"

    const usersSnap = await db.collection('users').get();

    for (const doc of usersSnap.docs) {
      const user = doc.data();
      const userId = doc.id;

      const appointment = user.lastNailAppointment;
      const fcmToken = user.fcmToken;

      if (!appointment || !fcmToken) continue;

      const appointmentDate = new Date(appointment).getTime();
      const diffDays = Math.floor(
        (now - appointmentDate) / (1000 * 60 * 60 * 24),
      );

      let notification = null;
      let reminderType = null;

      if (diffDays === 3) {
        reminderType = '3day';
        notification = {
          title: '💅 That mani was too cute to forget.',
          body: 'Snap it, upload it, save it for future inspo (and bragging rights)',
        };
      } else if (diffDays === 26) {
        reminderType = '26day';
        notification = {
          title: '⏳ Your nail date’s coming!',
          body: 'Do you even know what vibe you’re going for? Let’s find your perfect inspo before it’s mani time.',
        };
      }

      if (
        notification &&
        user.lastReminderSent?.[reminderType] !== today // hasn't sent today
      ) {
        await getMessaging().send({
          token: fcmToken,
          notification,
          data: {
            type: 'calendar',
          },
          android: {
            notification: {
              channelId: 'default',
            },
          },
        });

        logger.info(`📆 Sent calendar reminder to ${userId} (day ${diffDays})`);

        // Update lastReminderSent.<type> field
        await db
          .collection('users')
          .doc(userId)
          .update({
            [`lastReminderSent.${reminderType}`]: today,
          });
      }
    }
  },
);
