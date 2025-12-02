import * as functions from 'firebase-functions';
import * as admin from 'firebase-admin';

const db = admin.firestore();
const rtdb = admin.database();

/**
 * Triggered when a new ride is created
 * Finds nearby drivers and notifies them
 */
export const onRideRequested = functions.firestore
    .document('rides/{rideId}')
    .onCreate(async (snapshot, context) => {
        const ride = snapshot.data();
        const rideId = context.params.rideId;

        if (ride.status !== 'requested') {
            return null;
        }

        console.log(`Processing ride request: ${rideId}`);

        try {
            // Get nearby available drivers
            const driversSnapshot = await db
                .collection('drivers')
                .where('isOnline', '==', true)
                .where('isAvailable', '==', true)
                .where('status', '==', 'approved')
                .get();

            const nearbyDrivers: any[] = [];
            const maxRadius = 5; // 5 km radius

            driversSnapshot.forEach((doc) => {
                const driver = doc.data();
                if (driver.currentLocation) {
                    const distance = calculateDistance(
                        ride.pickup,
                        driver.currentLocation
                    );

                    if (distance <= maxRadius) {
                        nearbyDrivers.push({
                            id: doc.id,
                            distance,
                            rating: driver.rating || 5,
                        });
                    }
                }
            });

            if (nearbyDrivers.length === 0) {
                // No drivers available
                await snapshot.ref.update({
                    status: 'cancelled',
                    cancelledAt: Date.now(),
                    cancelReason: 'No drivers available',
                });
                return null;
            }

            // Sort by distance and rating
            nearbyDrivers.sort((a, b) => {
                // Prioritize closer drivers with good ratings
                const scoreA = a.distance - a.rating * 0.2;
                const scoreB = b.distance - b.rating * 0.2;
                return scoreA - scoreB;
            });

            // Notify top 3 drivers
            const driversToNotify = nearbyDrivers.slice(0, 3);
            const notifications: Promise<any>[] = [];

            for (const driver of driversToNotify) {
                // Create notification in Realtime Database for instant delivery
                const notificationRef = rtdb.ref(`rideRequests/${driver.id}/${rideId}`);
                notifications.push(
                    notificationRef.set({
                        rideId,
                        riderId: ride.riderId,
                        pickup: ride.pickup,
                        dropoff: ride.dropoff,
                        estimatedFare: ride.estimatedFare,
                        distance: driver.distance,
                        createdAt: Date.now(),
                        expiresAt: Date.now() + 30000, // 30 seconds to accept
                    })
                );

                // Also create a Firestore notification for persistence
                notifications.push(
                    db.collection('notifications').add({
                        userId: driver.id,
                        type: 'ride_request',
                        title: 'New Ride Request',
                        message: `Ride request ${driver.distance.toFixed(1)} km away`,
                        data: { rideId },
                        read: false,
                        createdAt: Date.now(),
                    })
                );
            }

            await Promise.all(notifications);

            // Set timeout to auto-cancel if not accepted
            setTimeout(async () => {
                const rideDoc = await snapshot.ref.get();
                const currentRide = rideDoc.data();

                if (currentRide && currentRide.status === 'requested') {
                    await snapshot.ref.update({
                        status: 'cancelled',
                        cancelledAt: Date.now(),
                        cancelReason: 'No driver accepted',
                    });
                }
            }, 30000);

            console.log(`Notified ${driversToNotify.length} drivers for ride ${rideId}`);
            return null;
        } catch (error) {
            console.error('Error in ride matching:', error);
            return null;
        }
    });

function calculateDistance(
    loc1: { latitude: number; longitude: number },
    loc2: { latitude: number; longitude: number }
): number {
    const R = 6371;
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
