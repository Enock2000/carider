'use client';

import { useState } from 'react';
import { useDriver } from '@/hooks/useDriver';

interface RideRequestProps {
    request: {
        rideId: string;
        riderId: string;
        pickup: any;
        dropoff: any;
        estimatedFare: number;
        distance: number;
        expiresAt: number;
    };
}

export default function RideRequestModal({ request }: RideRequestProps) {
    const { acceptRide } = useDriver();
    const [loading, setLoading] = useState(false);
    const [timeLeft, setTimeLeft] = useState(30);

    // Countdown timer
    useState(() => {
        const interval = setInterval(() => {
            const remaining = Math.max(0, Math.floor((request.expiresAt - Date.now()) / 1000));
            setTimeLeft(remaining);

            if (remaining === 0) {
                clearInterval(interval);
            }
        }, 1000);

        return () => clearInterval(interval);
    });

    const handleAccept = async () => {
        setLoading(true);
        try {
            await acceptRide(request.rideId);
        } catch (error) {
            console.error('Error accepting ride:', error);
            alert('Failed to accept ride');
        } finally {
            setLoading(false);
        }
    };

    if (timeLeft === 0) {
        return null;
    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <div className="glass rounded-3xl p-6 max-w-md w-full animate-slide-up">
                {/* Timer */}
                <div className="text-center mb-6">
                    <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-primary-100 mb-3">
                        <span className="text-3xl font-bold text-primary-700">{timeLeft}</span>
                    </div>
                    <h2 className="text-2xl font-bold mb-1">New Ride Request!</h2>
                    <p className="text-sm text-gray-600">Accept within {timeLeft} seconds</p>
                </div>

                {/* Ride Details */}
                <div className="space-y-4 mb-6">
                    <div className="card bg-primary-50 border-primary-200">
                        <div className="flex items-center justify-between">
                            <span className="text-sm font-medium text-primary-900">Estimated Earnings</span>
                            <span className="text-2xl font-bold text-primary-700">
                                ${request.estimatedFare.toFixed(2)}
                            </span>
                        </div>
                    </div>

                    <div className="space-y-3">
                        <div className="flex items-start gap-3">
                            <div className="w-3 h-3 bg-blue-500 rounded-full mt-1.5"></div>
                            <div>
                                <p className="text-xs text-gray-600 font-medium">PICKUP</p>
                                <p className="text-sm">{request.pickup.address || 'Pickup Location'}</p>
                            </div>
                        </div>

                        <div className="flex items-start gap-3">
                            <div className="w-3 h-3 bg-purple-500 rounded-full mt-1.5"></div>
                            <div>
                                <p className="text-xs text-gray-600 font-medium">DROPOFF</p>
                                <p className="text-sm">{request.dropoff.address || 'Dropoff Location'}</p>
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center justify-between text-sm text-gray-600">
                        <span>📍 Distance: {request.distance.toFixed(1)} km</span>
                        <span>⏱️ Est: {Math.ceil(request.distance / 40 * 60)} min</span>
                    </div>
                </div>

                {/* Actions */}
                <div className="flex gap-3">
                    <button
                        onClick={handleAccept}
                        disabled={loading}
                        className="flex-1 btn-primary"
                    >
                        {loading ? (
                            <span className="flex items-center justify-center">
                                <div className="spinner h-5 w-5 mr-2"></div>
                                Accepting...
                            </span>
                        ) : (
                            'Accept Ride'
                        )}
                    </button>
                </div>

                <div className="mt-4 text-center">
                    <p className="text-xs text-gray-500">
                        Request will expire automatically if not accepted
                    </p>
                </div>
            </div>
        </div>
    );
}
