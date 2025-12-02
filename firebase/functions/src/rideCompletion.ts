import * as functions from 'firebase-functions';
import * as admin from 'firebase-admin';

const db = admin.firestore();

/**
 * Triggered when a ride is completed
 * Updates driver earnings and statistics
 */
export const onRideCompleted = functions.firestore
    .document('rides/{rideId}')
    .onUpdate(async (change, context) => {
        const before = change.before.data();
        const after = change.after.data();

        // Check if ride just completed
        if (before.status !== 'completed' && after.status === 'completed') {
            const rideId = context.params.rideId;
            const driverId = after.driverId;
            const fare = after.actualFare || after.estimatedFare;

            if (!driverId) {
                return null;
            }

            try {
                const driverRef = db.collection('drivers').doc(driverId);
                const driverDoc = await driverRef.get();

                if (!driverDoc.exists) {
                    console.error(`Driver ${driverId} not found`);
                    return null;
                }

                const driver = driverDoc.data()!;
                const commission = fare * 0.2; // 20% platform commission
                const driverEarning = fare - commission;

                // Update driver earnings and stats
                await driverRef.update({
                    totalRides: admin.firestore.FieldValue.increment(1),
                    'earnings.today': admin.firestore.FieldValue.increment(driverEarning),
                    'earnings.week': admin.firestore.FieldValue.increment(driverEarning),
                    'earnings.month': admin.firestore.FieldValue.increment(driverEarning),
                    'earnings.total': admin.firestore.FieldValue.increment(driverEarning),
                    isAvailable: true, // Make driver available again
                });

                console.log(`Updated earnings for driver ${driverId}: +$${driverEarning.toFixed(2)}`);

                // If payment method was wallet, update rider's wallet
                if (after.paymentMethod === 'wallet') {
                    const riderRef = db.collection('riders').doc(after.riderId);
                    await riderRef.update({
                        walletBalance: admin.firestore.FieldValue.increment(-fare),
                    });

                    // Create wallet transaction
                    await db.collection('walletTransactions').add({
                        userId: after.riderId,
                        type: 'debit',
                        amount: fare,
                        description: `Ride payment - ${rideId}`,
                        reference: rideId,
                        createdAt: Date.now(),
                    });
                }

                return null;
            } catch (error) {
                console.error('Error updating driver earnings:', error);
                return null;
            }
        }

        return null;
    });
