'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { useDriver } from '@/hooks/useDriver';

export default function ActiveRidePage() {
    const { user, loading: authLoading } = useAuth();
    const { currentRide, updateRideStatus } = useDriver();
    const router = useRouter();

    useEffect(() => {
        if (!authLoading && !user) {
            router.push('/login');
        }
    }, [user, authLoading, router]);

    useEffect(() => {
        if (!currentRide) {
            router.push('/dashboard');
        }
    }, [currentRide, router]);

    const handleStatusUpdate = async (newStatus: string) => {
        if (!currentRide) return;

        try {
            await updateRideStatus(currentRide.id, newStatus);

            if (newStatus === 'completed') {
                router.push('/dashboard');
            }
        } catch (error) {
            console.error('Error updating ride status:', error);
            alert('Failed to update status');
        }
    };

    const openGoogleMaps = () => {
        if (!currentRide) return;

        const destination = currentRide.status === 'accepted' || currentRide.status === 'driver_arrived'
            ? currentRide.pickup
            : currentRide.dropoff;

        const url = `https://www.google.com/maps/dir/?api=1&destination=${destination.latitude},${destination.longitude}`;
        window.open(url, '_blank');
    };

    if (authLoading || !currentRide) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="spinner h-12 w-12"></div>
            </div>
        );
    }

    const getStatusInfo = () => {
        switch (currentRide.status) {
            case 'accepted':
                return {
                    title: 'Heading to Pickup',
                    action: 'I\'ve Arrived',
                    nextStatus: 'driver_arrived',
                    color: 'bg-blue-500',
                };
            case 'driver_arrived':
                return {
                    title: 'Arrived at Pickup',
                    action: 'Start Trip',
                    nextStatus: 'in_progress',
                    color: 'bg-yellow-500',
                };
            case 'in_progress':
                return {
                    title: 'Trip in Progress',
                    action: 'Complete Trip',
                    nextStatus: 'completed',
                    color: 'bg-purple-500',
                };
            default:
                return {
                    title: 'Active Ride',
                    action: 'Update',
                    nextStatus: '',
                    color: 'bg-gray-500',
                };
        }
    };

    const statusInfo = getStatusInfo();

    return (
        <div className="min-h-screen flex flex-col bg-gray-50">
            {/* Header */}
            <header className="glass border-b border-white/20 px-4 py-3">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className={`w-3 h-3 rounded-full ${statusInfo.color} animate-pulse`}></div>
                        <div>
                            <h2 className="font-semibold">{statusInfo.title}</h2>
                            <p className="text-xs text-gray-600">Ride ID: {currentRide.id.slice(0, 8)}</p>
                        </div>
                    </div>
                    <button
                        onClick={() => router.push('/dashboard')}
                        className="text-sm text-gray-600 hover:text-gray-800"
                    >
                        Cancel
                    </button>
                </div>
            </header>

            <div className="flex-1 p-4 space-y-4">
                {/* Fare Card */}
                <div className="card bg-gradient-to-r from-primary-600 to-accent-600 text-white">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm opacity-90">You'll Earn</p>
                            <p className="text-3xl font-bold">
                                ${((currentRide.estimatedFare || 0) * 0.8).toFixed(2)}
                            </p>
                            <p className="text-xs opacity-75">After 20% platform fee</p>
                        </div>
                        <div className="text-5xl">💵</div>
                    </div>
                </div>

                {/* Trip Details */}
                <div className="card">
                    <h3 className="font-semibold mb-4">Trip Details</h3>

                    <div className="space-y-4">
                        <div className="flex items-start gap-3">
                            <div className="w-3 h-3 bg-blue-500 rounded-full mt-1.5"></div>
                            <div className="flex-1">
                                <p className="text-xs text-gray-600 font-medium">PICKUP</p>
                                <p className="text-sm font-medium">{currentRide.pickup.address || 'Pickup Location'}</p>
                            </div>
                        </div>

                        <div className="h-6 w-0.5 bg-gray-300 ml-1.5"></div>

                        <div className="flex items-start gap-3">
                            <div className="w-3 h-3 bg-purple-500 rounded-full mt-1.5"></div>
                            <div className="flex-1">
                                <p className="text-xs text-gray-600 font-medium">DROPOFF</p>
                                <p className="text-sm font-medium">{currentRide.dropoff.address || 'Dropoff Location'}</p>
                            </div>
                        </div>
                    </div>

                    <div className="mt-4 pt-4 border-t border-gray-200 flex items-center justify-between text-sm">
                        <span className="text-gray-600">Distance</span>
                        <span className="font-medium">{currentRide.distance} km</span>
                    </div>
                </div>

                {/* Rider Info */}
                <div className="card">
                    <h3 className="font-semibold mb-3">Rider Information</h3>
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-gradient-to-br from-blue-400 to-purple-500 rounded-full flex items-center justify-center text-white font-bold text-lg">
                            R
                        </div>
                        <div className="flex-1">
                            <p className="font-medium">Rider</p>
                            <p className="text-sm text-gray-600">ID: {currentRide.riderId.slice(0, 8)}</p>
                        </div>
                        <div className="flex gap-2">
                            <button className="p-3 bg-primary-100 rounded-full hover:bg-primary-200 transition-colors">
                                <svg className="w-5 h-5 text-primary-600" fill="currentColor" viewBox="0 0 20 20">
                                    <path d="M2 3a1 1 0 011-1h2.153a1 1 0 01.986.836l.74 4.435a1 1 0 01-.54 1.06l-1.548.773a11.037 11.037 0 006.105 6.105l.774-1.548a1 1 0 011.059-.54l4.435.74a1 1 0 01.836.986V17a1 1 0 01-1 1h-2C7.82 18 2 12.18 2 5V3z" />
                                </svg>
                            </button>
                        </div>
                    </div>
                </div>

                {/* Navigation Button */}
                <button
                    onClick={openGoogleMaps}
                    className="w-full btn-secondary flex items-center justify-center gap-2"
                >
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
                    </svg>
                    Navigate with Google Maps
                </button>

                {/* Status Action Button */}
                <button
                    onClick={() => handleStatusUpdate(statusInfo.nextStatus)}
                    className="w-full btn-primary"
                >
                    {statusInfo.action}
                </button>
            </div>
        </div>
    );
}
