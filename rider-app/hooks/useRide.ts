'use client';

import { useState, useEffect } from 'react';
import { collection, doc, getDoc, onSnapshot, updateDoc, addDoc } from 'firebase/firestore';
import { ref, onValue, set } from 'firebase/database';
import { db, rtdb } from '@/lib/firebase';
import { useAuth } from './useAuth';

interface Location {
    latitude: number;
    longitude: number;
    address?: string;
}

interface Ride {
    id: string;
    status: string;
    pickup: Location;
    dropoff: Location;
    driverId?: string;
    estimatedFare: number;
    [key: string]: any;
}

export function useRide() {
    const { user } = useAuth();
    const [currentRide, setCurrentRide] = useState<Ride | null>(null);
    const [driverLocation, setDriverLocation] = useState<Location | null>(null);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (!user) return;

        // Listen for active rides
        const ridesRef = collection(db, 'rides');
        const unsubscribe = onSnapshot(ridesRef, (snapshot) => {
            const activeRide = snapshot.docs.find((doc) => {
                const ride = doc.data();
                return ride.riderId === user.uid &&
                    ['requested', 'accepted', 'driver_arrived', 'in_progress'].includes(ride.status);
            });

            if (activeRide) {
                setCurrentRide({ id: activeRide.id, ...activeRide.data() } as Ride);
            } else {
                setCurrentRide(null);
                setDriverLocation(null);
            }
        });

        return unsubscribe;
    }, [user]);

    useEffect(() => {
        if (!currentRide?.driverId) return;

        // Listen to driver location in Realtime Database
        const driverLocationRef = ref(rtdb, `driverLocations/${currentRide.driverId}`);
        const unsubscribe = onValue(driverLocationRef, (snapshot) => {
            const data = snapshot.val();
            if (data?.location) {
                setDriverLocation(data.location);
            }
        });

        return unsubscribe;
    }, [currentRide?.driverId]);

    const requestRide = async (pickup: Location, dropoff: Location, estimatedFare: number, paymentMethod: string) => {
        if (!user) throw new Error('User not authenticated');

        setLoading(true);
        try {
            // Calculate distance (simplified)
            const distance = calculateDistance(pickup, dropoff);
            const duration = Math.ceil(distance / 40 * 60); // Assume 40 km/h average

            const rideData = {
                riderId: user.uid,
                status: 'requested',
                pickup,
                dropoff,
                estimatedFare,
                distance,
                duration,
                paymentMethod,
                paymentStatus: 'pending',
                createdAt: Date.now(),
            };

            const rideRef = await addDoc(collection(db, 'rides'), rideData);
            console.log('Ride requested:', rideRef.id);
            return rideRef.id;
        } catch (error) {
            console.error('Error requesting ride:', error);
            throw error;
        } finally {
            setLoading(false);
        }
    };

    const cancelRide = async (rideId: string) => {
        setLoading(true);
        try {
            const rideRef = doc(db, 'rides', rideId);
            await updateDoc(rideRef, {
                status: 'cancelled',
                cancelledAt: Date.now(),
                cancelledBy: user?.uid,
            });
        } catch (error) {
            console.error('Error cancelling ride:', error);
            throw error;
        } finally {
            setLoading(false);
        }
    };

    return {
        currentRide,
        driverLocation,
        loading,
        requestRide,
        cancelRide,
    };
}

function calculateDistance(loc1: Location, loc2: Location): number {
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
    return parseFloat((R * c).toFixed(2));
}

function toRadians(degrees: number): number {
    return degrees * (Math.PI / 180);
}
