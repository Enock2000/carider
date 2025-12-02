'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { useRide } from '@/hooks/useRide';
import RideMap from '@/components/Map/RideMap';
import LocationSearch from '@/components/RideRequest/LocationSearch';
import PaymentMethodSelector from '@/components/Payment/PaymentMethod';

interface Location {
    latitude: number;
    longitude: number;
    address?: string;
}

export default function HomePage() {
    const { user, userData, loading: authLoading, signOut } = useAuth();
    const { currentRide, loading: rideLoading, requestRide } = useRide();
    const router = useRouter();

    const [pickup, setPickup] = useState<Location | null>(null);
    const [dropoff, setDropoff] = useState<Location | null>(null);
    const [estimatedFare, setEstimatedFare] = useState<number>(0);
    const [selectedPaymentMethod, setSelectedPaymentMethod] = useState('cash');
    const [showPaymentModal, setShowPaymentModal] = useState(false);

    useEffect(() => {
        if (!authLoading && !user) {
            router.push('/login');
        }
    }, [user, authLoading, router]);

    useEffect(() => {
        if (currentRide) {
            router.push('/tracking');
        }
    }, [currentRide, router]);

    useEffect(() => {
        if (pickup && dropoff) {
            const fare = calculateFare(pickup, dropoff);
            setEstimatedFare(fare);
        }
    }, [pickup, dropoff]);

    const calculateFare = (pickup: Location, dropoff: Location) => {
        const distance = calculateDistance(pickup, dropoff);
        const baseFare = 2.5;
        const perKm = 1.2;
        const bookingFee = 1.0;

        const fare = baseFare + (distance * perKm) + bookingFee;
        return Math.max(fare, 5.0); // Minimum fare
    };

    const calculateDistance = (loc1: Location, loc2: Location): number => {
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
        return parseFloat((R * c).toFixed(2));
    };

    const toRadians = (degrees: number) => degrees * (Math.PI / 180);

    const handleRequestRide = async () => {
        if (!pickup || !dropoff) {
            alert('Please select pickup and dropoff locations');
            return;
        }

        try {
            await requestRide(pickup, dropoff, estimatedFare, selectedPaymentMethod);
            // Will redirect to tracking page via useEffect
        } catch (error) {
            console.error('Error requesting ride:', error);
            alert('Failed to request ride. Please try again.');
        }
    };

    if (authLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="spinner h-12 w-12"></div>
            </div>
        );
    }

    if (!user) return null;

    return (
        <div className="h-screen flex flex-col">
            {/* Header */}
            <header className="glass border-b border-white/20 px-4 py-3 flex items-center justify-between z-10">
                <div>
                    <h1 className="text-xl font-bold gradient-text">RideShare</h1>
                    <p className="text-sm text-gray-600">Hello, {userData?.name || 'Rider'}!</p>
                </div>
                <div className="flex items-center gap-4">
                    <div className="glass px-3 py-2 rounded-lg">
                        <span className="text-sm font-medium text-primary-700">
                            ${userData?.walletBalance?.toFixed(2) || '0.00'}
                        </span>
                    </div>
                    <button
                        onClick={signOut}
                        className="text-sm text-gray-600 hover:text-red-600 transition-colors"
                    >
                        Logout
                    </button>
                </div>
            </header>

            <div className="flex-1 relative">
                {/* Map */}
                <RideMap
                    pickup={pickup}
                    dropoff={dropoff}
                    onMapClick={(location) => {
                        if (!pickup) {
                            setPickup(location);
                        } else if (!dropoff) {
                            setDropoff(location);
                        }
                    }}
                />

                {/* Ride Request Panel */}
                <div className="absolute bottom-0 left-0 right-0 p-4 pointer-events-none">
                    <div className="glass rounded-3xl p-6 max-w-2xl mx-auto pointer-events-auto animate-slide-up">
                        <div className="space-y-4">
                            {/* Location Inputs */}
                            <LocationSearch
                                label="Pickup Location"
                                value={pickup?.address || ''}
                                onSelect={(location) => setPickup(location)}
                                placeholder="Where are you?"
                            />

                            <LocationSearch
                                label="Dropoff Location"
                                value={dropoff?.address || ''}
                                onSelect={(location) => setDropoff(location)}
                                placeholder="Where to?"
                            />

                            {/* Fare Estimate */}
                            {pickup && dropoff && (
                                <div className="glass-dark rounded-xl p-4">
                                    <div className="flex justify-between items-center">
                                        <span className="text-white font-medium">Estimated Fare</span>
                                        <span className="text-2xl font-bold text-white">
                                            ${estimatedFare.toFixed(2)}
                                        </span>
                                    </div>
                                    <div className="text-xs text-gray-300 mt-1">
                                        {calculateDistance(pickup, dropoff)} km • ~{Math.ceil(calculateDistance(pickup, dropoff) / 40 * 60)} min
                                    </div>
                                </div>
                            )}

                            {/* Payment Method */}
                            {pickup && dropoff && (
                                <button
                                    onClick={() => setShowPaymentModal(true)}
                                    className="w-full glass rounded-xl p-4 flex items-center justify-between hover:shadow-glass-lg transition-all"
                                >
                                    <span className="text-sm font-medium text-gray-700">Payment Method</span>
                                    <span className="text-sm text-primary-600 font-medium capitalize">
                                        {selectedPaymentMethod}
                                    </span>
                                </button>
                            )}

                            {/* Request Ride Button */}
                            <button
                                onClick={handleRequestRide}
                                disabled={!pickup || !dropoff || rideLoading}
                                className="w-full btn-primary"
                            >
                                {rideLoading ? (
                                    <span className="flex items-center justify-center">
                                        <div className="spinner h-5 w-5 mr-2"></div>
                                        Requesting Ride...
                                    </span>
                                ) : (
                                    'Request Ride'
                                )}
                            </button>

                            {/* Clear Button */}
                            {(pickup || dropoff) && (
                                <button
                                    onClick={() => {
                                        setPickup(null);
                                        setDropoff(null);
                                    }}
                                    className="w-full btn-secondary text-sm"
                                >
                                    Clear Locations
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Payment Method Modal */}
            {showPaymentModal && (
                <PaymentMethodSelector
                    selected={selectedPaymentMethod}
                    onSelect={(method) => {
                        setSelectedPaymentMethod(method);
                        setShowPaymentModal(false);
                    }}
                    onClose={() => setShowPaymentModal(false)}
                    walletBalance={userData?.walletBalance || 0}
                />
            )}
        </div>
    );
}
