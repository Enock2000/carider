'use client';

import { useState, useEffect } from 'react';
import { doc, updateDoc, collection, onSnapshot, query, where } from 'firebase/firestore';
import { ref, onValue, set, remove } from 'firebase/database';
import { db, rtdb } from '@/lib/firebase';
import { useAuth } from './useAuth';

interface RideRequest {
    rideId: string;
    riderId: string;
    pickup: any;
    dropoff: any;
    estimatedFare: number;
    distance: number;
    expiresAt: number;
}

export function useDriver() {
    const { user, userData } = useAuth();
    const [rideRequests, setRideRequests] = useState<RideRequest[]>([]);
    const [currentRide, setCurrentRide] = useState<any | null>(null);
    const [isOnline, setIsOnline] = useState(false);

    // Listen for ride requests from Realtime Database
    useEffect(() => {
        if (!user || !isOnline) return;

        const requestsRef = ref(rtdb, `rideRequests/${user.uid}`);
        const unsubscribe = onValue(requestsRef, (snapshot) => {
            const data = snapshot.val();
            if (data) {
                const requests = Object.values(data) as RideRequest[];
                // Filter out expired requests
                const validRequests = requests.filter(r => r.expiresAt > Date.now());
                setRideRequests(validRequests);
            } else {
                setRideRequests([]);
            }
        });

        return unsubscribe;
    }, [user, isOnline]);

    // Listen for current active ride
    useEffect(() => {
        if (!user) return;

        const ridesQuery = query(
            collection(db, 'rides'),
            where('driverId', '==', user.uid),
            where('status', 'in', ['accepted', 'driver_arrived', 'in_progress'])
        );

        const unsubscribe = onSnapshot(ridesQuery, (snapshot) => {
            if (!snapshot.empty) {
                const ride = { id: snapshot.docs[0].id, ...snapshot.docs[0].data() };
                setCurrentRide(ride);
            } else {
                setCurrentRide(null);
            }
        });

        return unsubscribe;
    }, [user]);

    const toggleOnline = async () => {
        if (!user) return;

        const newStatus = !isOnline;
        setIsOnline(newStatus);

        await updateDoc(doc(db, 'drivers', user.uid), {
            isOnline: newStatus,
            isAvailable: newStatus,
        });

        if (newStatus) {
            await set(ref(rtdb, `onlineDrivers/${user.uid}`), {
                isOnline: true,
                lastSeen: Date.now(),
            });
        } else {
            await remove(ref(rtdb, `onlineDrivers/${user.uid}`));
        }
    };

    const updateLocation = async (latitude: number, longitude: number) => {
        if (!user || !isOnline) return;

        await set(ref(rtdb, `driverLocations/${user.uid}`), {
            location: { latitude, longitude },
            heading: 0,
            speed: 0,
            isOnline,
            isAvailable: !currentRide,
            currentRideId: currentRide?.id || null,
            lastUpdated: Date.now(),
        });
    };

    const acceptRide = async (rideId: string) => {
        if (!user) return;

        try {
            // Update ride in Firestore
            await updateDoc(doc(db, 'rides', rideId), {
                driverId: user.uid,
                status: 'accepted',
                acceptedAt: Date.now(),
            });

            // Remove ride request from Realtime Database
            await remove(ref(rtdb, `rideRequests/${user.uid}/${rideId}`));

            // Mark driver as unavailable
            await updateDoc(doc(db, 'drivers', user.uid), {
                isAvailable: false,
            });

            return true;
        } catch (error) {
            console.error('Error accepting ride:', error);
            throw error;
        }
    };

    const updateRideStatus = async (rideId: string, status: string) => {
        const updates: any = { status };

        if (status === 'driver_arrived') {
            updates.arrivedAt = Date.now();
        } else if (status === 'in_progress') {
            updates.startedAt = Date.now();
        } else if (status === 'completed') {
            updates.completedAt = Date.now();
            updates.actualFare = currentRide?.estimatedFare; // Could calculate actual fare here
        }

        await updateDoc(doc(db, 'rides', rideId), updates);
    };

    return {
        rideRequests,
        currentRide,
        isOnline,
        toggleOnline,
        updateLocation,
        acceptRide,
        updateRideStatus,
    };
}
