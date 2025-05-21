const {onRequest} = require('firebase-functions/v2/https');
const {
  onDocumentCreated,
  onDocumentUpdated,
} = require('firebase-functions/v2/firestore');
const {onSchedule} = require('firebase-functions/v2/scheduler');
const admin = require('firebase-admin');
admin.initializeApp();

const db = admin.firestore();
const messaging = admin.messaging();

// ✅ Push util
const sendPush = async (userId, title, body) => {
  const doc = await db.collection('users').doc(userId).get();
  const user = doc.data();
  if (!user?.fcmToken) return;

  const msg = {
    token: user.fcmToken,
    notification: {title, body},
  };

  try {
    await messaging.send(msg);
    console.log(`✅ Push sent to ${userId}`);
  } catch (err) {
    console.error(`🔥 Failed to push to ${userId}`, err);
  }
};

// 💬 Chat Message Notification
exports.onNewMessage = onDocumentCreated(
  'chats/{chatId}/messages/{messageId}',
  async event => {
    const msg = event.data.data();
    const chatSnap = await db.doc(`chats/${event.params.chatId}`).get();
    const chat = chatSnap.data();

    const recipients = chat.members.filter(uid => uid !== msg.senderId);
    await Promise.all(
      recipients.map(uid =>
        sendPush(uid, '💬 New Message', msg.text || 'You got a message'),
      ),
    );
  },
);

// ❤️ Like Notification
exports.onDesignLiked = onDocumentCreated(
  'designs/{designId}/likes/{likeId}',
  async event => {
    const {userId: likerId} = event.data.data();
    const designSnap = await db.doc(`designs/${event.params.designId}`).get();
    const design = designSnap.data();

    if (likerId !== design.ownerId) {
      await sendPush(
        design.ownerId,
        '💖 Your design got a like!',
        'Tap to see who liked it',
      );
    }
  },
);

// 👥 Group Chat Add
exports.onGroupChatUpdate = onDocumentUpdated('chats/{chatId}', async event => {
  const before = event.data.before.data();
  const after = event.data.after.data();

  const newMembers = after.members.filter(uid => !before.members.includes(uid));

  await Promise.all(
    newMembers.map(uid =>
      sendPush(
        uid,
        '👥 New Group',
        `You were added to ${after.name || 'a group chat'}`,
      ),
    ),
  );
});

// 📅 3-day & 21-day Post-Appointment Reminders
exports.dailyAppointmentFollowup = onSchedule('every day 03:00', async () => {
  const now = Date.now();
  const day3 = now - 3 * 86400000;
  const week3 = now - 21 * 86400000;

  const snap = await db
    .collection('users')
    .where('appointmentTimestamp', 'in', [day3, week3])
    .get();

  snap.forEach(doc => {
    const u = doc.data();
    const msg =
      u.appointmentTimestamp === day3
        ? 'It’s been 3 days! Ready for a fresh set? 💅'
        : '3 weeks flew by — time to glam again ✨';

    sendPush(doc.id, '⏳ Time for your next appointment?', msg);
  });
});

// 🕒 Inactivity Reminder
exports.inactivityReminder = onSchedule('every day 04:00', async () => {
  const cutoff = Date.now() - 2 * 86400000;

  const snap = await db
    .collection('users')
    .where('lastActive', '<=', cutoff)
    .get();

  snap.forEach(doc => {
    sendPush(
      doc.id,
      'Hey, we miss you 👀',
      'Come back and explore fresh nail art!',
    );
  });
});

// 🎉 Seasonal Broadcast
exports.sendSeasonalBlast = onRequest(async (req, res) => {
  const {title, body} = req.body;

  try {
    await messaging.sendToTopic('seasonal', {
      notification: {title, body},
    });
    res.status(200).send('✅ Seasonal push sent');
  } catch (err) {
    console.error('🔥 Failed seasonal push', err);
    res.status(500).send('❌ Failed to send');
  }
});
