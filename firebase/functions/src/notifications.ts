import * as functions from 'firebase-functions';
import * as admin from 'firebase-admin';

/**
 * Send ride notification (placeholder for FCM implementation)
 */
export const sendRideNotification = functions.https.onCall(async (data, context) => {
    if (!context.auth) {
        throw new functions.https.HttpsError('unauthenticated', 'Must be authenticated');
    }

    const { userId, title, message, notificationType, rideId } = data;

    try {
        // Create notification in Firestore
        await admin.firestore().collection('notifications').add({
            userId,
            title,
            message,
            type: notificationType,
            read: false,
            data: { rideId },
            createdAt: Date.now(),
        });

        // TODO: Send FCM push notification if user has FCM token
        // const userDoc = await admin.firestore().collection('users').doc(userId).get();
        // const fcmToken = userDoc.data()?.fcmToken;
        // if (fcmToken) {
        //   await admin.messaging().send({
        //     token: fcmToken,
        //     notification: { title, body: message },
        //     data: { rideId: rideId || '' },
        //   });
        // }

        return { success: true };
    } catch (error: any) {
        console.error('Error sending notification:', error);
        throw new functions.https.HttpsError('internal', error.message);
    }
});
