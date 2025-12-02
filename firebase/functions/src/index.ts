import * as functions from 'firebase-functions';
import * as admin from 'firebase-admin';

// Initialize Firebase Admin
admin.initializeApp();

const db = admin.firestore();
const rtdb = admin.database();

// Export all Cloud Functions
export { onRideRequested } from './rideMatching';
export { createPaymentIntent, handleStripeWebhook } from './payments';
export { sendRideNotification } from './notifications';
export { onRideCompleted } from './rideCompletion';

/**
 * Callable function to get nearby drivers
 */
export const getNearbyDrivers = functions.https.onCall(async (data, context) => {
    if (!context.auth) {
        throw new functions.https.HttpsError('unauthenticated', 'Must be authenticated');
    }

    const { latitude, longitude, radius = 5 } = data;

    try {
        // Get all online and available drivers
        const driversSnapshot = await db
            .collection('drivers')
            .where('isOnline', '==', true)
            .where('isAvailable', '==', true)
            .get();

        const nearbyDrivers: any[] = [];

        driversSnapshot.forEach((doc) => {
            const driver = doc.data();
            if (driver.currentLocation) {
                const distance = calculateDistance(
                    { latitude, longitude },
                    driver.currentLocation
                );

                if (distance <= radius) {
                    nearbyDrivers.push({
                        id: doc.id,
                        ...driver,
                        distance,
                    });
                }
            }
        });

        // Sort by distance
        nearbyDrivers.sort((a, b) => a.distance - b.distance);

        return { drivers: nearbyDrivers };
    } catch (error) {
        console.error('Error getting nearby drivers:', error);
        throw new functions.https.HttpsError('internal', 'Failed to get nearby drivers');
    }
});

/**
 * Helper function to calculate distance between two coordinates
 */
function calculateDistance(
    loc1: { latitude: number; longitude: number },
    loc2: { latitude: number; longitude: number }
): number {
    const R = 6371; // Earth's radius in km
    const dLat = toRadians(loc2.latitude - loc1.latitude);
    const dLon = toRadians(loc2.longitude - loc1.longitude);

    const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(toRadians(loc1.latitude)) *
        Math.cos(toRadians(loc2.latitude)) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
}

function toRadians(degrees: number): number {
    return degrees * (Math.PI / 180);
}
