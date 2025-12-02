'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { useRide } from '@/hooks/useRide';
import RideMap from '@/components/Map/RideMap';

export default function TrackingPage() {
    const { user, loading: authLoading } = useAuth();
    const { currentRide, driverLocation, loading, cancelRide } = useRide();
    const router = useRouter();

    useEffect(() => {
        if (!authLoading && !user) {
            router.push('/login');
        }
    }, [user, authLoading, router]);

    useEffect(() => {
        if (!loading && !currentRide) {
            router.push('/home');
        }
    }, [currentRide, loading, router]);

    const handleCancelRide = async () => {
        if (!currentRide) return;

        const confirmed = confirm('Are you sure you want to cancel this ride?');
        if (confirmed) {
            try {
                await cancelRide(currentRide.id);
                router.push('/home');
            } catch (error) {
                console.error('Error cancelling ride:', error);
                alert('Failed to cancel ride');
            }
        }
    };

    if (authLoading || loading || !currentRide) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="spinner h-12 w-12"></div>
            </div>
        );
    }

    const getStatusMessage = () => {
        switch (currentRide.status) {
            case 'requested':
                return 'Finding nearby drivers...';
            case 'accepted':
                return 'Driver is on the way to pick you up';
            case 'driver_arrived':
                return 'Driver has arrived!';
            case 'in_progress':
                return 'En route to destination';
            default:
                return 'Processing your ride...';
        }
    };

    const getStatusColor = () => {
        switch (currentRide.status) {
            case 'requested':
                return 'bg-yellow-500';
            case 'accepted':
                return 'bg-blue-500';
            case 'driver_arrived':
                return 'bg-green-500';
            case 'in_progress':
                return 'bg-purple-500';
            default:
                return 'bg-gray-500';
        }
    };

    return (
        <div className="h-screen flex flex-col">
            {/* Header */}
            <header className="glass border-b border-white/20 px-4 py-3 z-10">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className={`w-3 h-3 rounded-full ${getStatusColor()} animate-pulse`} />
                        <div>
                            <h2 className="font-semibold text-gray-900">{getStatusMessage()}</h2>
                            <p className="text-xs text-gray-600">Ride ID: {currentRide.id.slice(0, 8)}</p>
                        </div>
                    </div>
                    {currentRide.status === 'requested' && (
                        <button
                            onClick={handleCancelRide}
                            className="text-sm text-red-600 hover:text-red-700 font-medium"
                        >
                            Cancel
                        </button>
                    )}
                </div>
            </header>

            {/* Map */}
            <div className="flex-1 relative">
                <RideMap
                    pickup={currentRide.pickup}
                    dropoff={currentRide.dropoff}
                    driverLocation={driverLocation}
                />

                {/* Ride Info Panel */}
                <div className="absolute bottom-0 left-0 right-0 p-4 pointer-events-none">
                    <div className="glass rounded-3xl p-6 max-w-2xl mx-auto pointer-events-auto animate-slide-up">
                        <div className="space-y-4">
                            {/* Driver Info (if assigned) */}
                            {currentRide.driverId && (
                                <div className="flex items-center gap-4 pb-4 border-b border-gray-200">
                                    <div className="w-16 h-16 bg-gradient-to-br from-primary-400 to-primary-600 rounded-full flex items-center justify-center text-white text-2xl font-bold">
                                        D
                                    </div>
                                    <div className="flex-1">
                                        <h3 className="font-semibold text-gray-900">Your Driver</h3>
                                        <p className="text-sm text-gray-600">Driver ID: {currentRide.driverId.slice(0, 8)}</p>
                                    </div>
                                    <div className="flex gap-2">
                                        <button className="p-3 bg-primary-100 rounded-full hover:bg-primary-200 transition-colors">
                                            <svg className="w-5 h-5 text-primary-600" fill="currentColor" viewBox="0 0 20 20">
                                                <path d="M2 3a1 1 0 011-1h2.153a1 1 0 01.986.836l.74 4.435a1 1 0 01-.54 1.06l-1.548.773a11.037 11.037 0 006.105 6.105l.774-1.548a1 1 0 011.059-.54l4.435.74a1 1 0 01.836.986V17a1 1 0 01-1 1h-2C7.82 18 2 12.18 2 5V3z" />
                                            </svg>
                                        </button>
                                        <button className="p-3 bg-green-100 rounded-full hover:bg-green-200 transition-colors">
                                            <svg className="w-5 h-5 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                                                <path fillRule="evenodd" d="M18 10c0 3.866-3.582 7-8 7a8.841 8.841 0 01-4.083-.98L2 17l1.338-3.123C2.493 12.767 2 11.434 2 10c0-3.866 3.582-7 8-7s8 3.134 8 7zM7 9H5v2h2V9zm8 0h-2v2h2V9zM9 9h2v2H9V9z" clipRule="evenodd" />
                                            </svg>
                                        </button>
                                    </div>
                                </div>
                            )}

                            {/* Trip Details */}
                            <div className="space-y-3">
                                <div className="flex items-start gap-3">
                                    <div className="w-3 h-3 bg-primary-500 rounded-full mt-1.5" />
                                    <div className="flex-1">
                                        <p className="text-xs text-gray-600 font-medium">PICKUP</p>
                                        <p className="text-sm text-gray-900">{currentRide.pickup.address || 'Pickup Location'}</p>
                                    </div>
                                </div>

                                <div className="flex items-start gap-3">
                                    <div className="w-3 h-3 bg-secondary-500 rounded-full mt-1.5" />
                                    <div className="flex-1">
                                        <p className="text-xs text-gray-600 font-medium">DROPOFF</p>
                                        <p className="text-sm text-gray-900">{currentRide.dropoff.address || 'Dropoff Location'}</p>
                                    </div>
                                </div>
                            </div>

                            {/* Fare & Payment */}
                            <div className="glass-dark rounded-xl p-4 flex items-center justify-between">
                                <div>
                                    <p className="text-xs text-gray-300">Estimated Fare</p>
                                    <p className="text-2xl font-bold text-white">${currentRide.estimatedFare.toFixed(2)}</p>
                                </div>
                                <div className="px-4 py-2 bg-white/20 rounded-lg">
                                    <p className="text-xs text-gray-300">Payment</p>
                                    <p className="text-sm font-medium text-white capitalize">{currentRide.paymentMethod}</p>
                                </div>
                            </div>

                            {/* Loading indicator for requested status */}
                            {currentRide.status === 'requested' && (
                                <div className="flex items-center justify-center gap-2 py-4">
                                    <div className="spinner h-5 w-5"></div>
                                    <span className="text-sm text-gray-600">Searching for drivers...</span>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
