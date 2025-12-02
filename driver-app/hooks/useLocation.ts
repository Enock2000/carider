'use client';

import { useState, useEffect } from 'react';

interface Location {
    latitude: number;
    longitude: number;
}

export function useLocation(onLocationUpdate?: (location: Location) => void) {
    const [location, setLocation] = useState<Location | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [tracking, setTracking] = useState(false);

    useEffect(() => {
        if (!tracking) return;

        if (!navigator.geolocation) {
            setError('Geolocation is not supported by your browser');
            return;
        }

        const watchId = navigator.geolocation.watchPosition(
            (position) => {
                const newLocation = {
                    latitude: position.coords.latitude,
                    longitude: position.coords.longitude,
                };
                setLocation(newLocation);
                if (onLocationUpdate) {
                    onLocationUpdate(newLocation);
                }
            },
            (error) => {
                setError(error.message);
            },
            {
                enableHighAccuracy: true,
                maximumAge: 0,
                timeout: 5000,
            }
        );

        return () => {
            navigator.geolocation.clearWatch(watchId);
        };
    }, [tracking, onLocationUpdate]);

    const startTracking = () => setTracking(true);
    const stopTracking = () => setTracking(false);

    return {
        location,
        error,
        tracking,
        startTracking,
        stopTracking,
    };
}
