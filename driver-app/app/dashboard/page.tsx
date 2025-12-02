'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { useDriver } from '@/hooks/useDriver';
import { useLocation } from '@/hooks/useLocation';
import RideRequestModal from '@/components/RideRequest/IncomingRide';

export default function DashboardPage() {
    const { user, userData, loading: authLoading, signOut } = useAuth();
    const {
        rideRequests,
        currentRide,
        isOnline,
        toggleOnline,
        updateLocation
    } = useDriver();
    const { location, startTracking, stopTracking } = useLocation(updateLocation);
    const router = useRouter();

    useEffect(() => {
        if (!authLoading && !user) {
            router.push('/login');
        }
    }, [user, authLoading, router]);

    useEffect(() => {
        if (currentRide) {
            router.push('/active-ride');
        }
    }, [currentRide, router]);

    useEffect(() => {
        if (isOnline) {
            startTracking();
        } else {
            stopTracking();
        }
    }, [isOnline, startTracking, stopTracking]);

    const handleToggleOnline = async () => {
        await toggleOnline();
    };

    if (authLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="spinner h-12 w-12"></div>
            </div>
        );
    }

    if (!user) return null;

    // Check if driver is approved
    if (userData?.status === 'pending') {
        return (
            <div className="min-h-screen flex items-center justify-center p-4">
                <div className="glass rounded-3xl p-8 max-w-md text-center">
                    <div className="text-6xl mb-4">⏳</div>
                    <h2 className="text-2xl font-bold mb-3">Account Pending</h2>
                    <p className="text-gray-600 mb-6">
                        Your driver account is under review. We'll notify you once you're approved to start driving.
                    </p>
                    <button onClick={signOut} className="btn-secondary">
                        Logout
                    </button>
                </div>
            </div>
        );
    }

    if (userData?.status === 'suspended') {
        return (
            <div className="min-h-screen flex items-center justify-center p-4">
                <div className="glass rounded-3xl p-8 max-w-md text-center">
                    <div className="text-6xl mb-4">🚫</div>
                    <h2 className="text-2xl font-bold mb-3">Account Suspended</h2>
                    <p className="text-gray-600 mb-6">
                        Your driver account has been suspended. Please contact support for more information.
                    </p>
                    <button onClick={signOut} className="btn-secondary">
                        Logout
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen flex flex-col">
            {/* Header */}
            <header className="glass border-b border-white/20 px-4 py-3 flex items-center justify-between">
                <div>
                    <h1 className="text-xl font-bold gradient-text">Driver Dashboard</h1>
                    <p className="text-sm text-gray-600">{userData?.name}</p>
                </div>
                <div className="flex items-center gap-4">
                    <button
                        onClick={() => router.push('/earnings')}
                        className="text-sm text-primary-700 hover:text-primary-800 font-medium"
                    >
                        Earnings
                    </button>
                    <button
                        onClick={signOut}
                        className="text-sm text-gray-600 hover:text-red-600 transition-colors"
                    >
                        Logout
                    </button>
                </div>
            </header>

            <div className="flex-1 p-4 space-y-4">
                {/* Online Toggle Card */}
                <div className="glass rounded-3xl p-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <h2 className="text-2xl font-bold mb-1">
                                {isOnline ? 'You\'re Online' : 'You\'re Offline'}
                            </h2>
                            <p className="text-sm text-gray-600">
                                {isOnline
                                    ? 'Ready to accept rides'
                                    : 'Go online to start receiving ride requests'}
                            </p>
                        </div>
                        <button
                            onClick={handleToggleOnline}
                            className={`relative inline-flex h-16 w-32 items-center rounded-full transition-colors ${isOnline ? 'bg-primary-600' : 'bg-gray-300'
                                }`}
                        >
                            <span
                                className={`inline-block h-12 w-12 transform rounded-full bg-white shadow-lg transition-transform ${isOnline ? 'translate-x-16' : 'translate-x-2'
                                    }`}
                            />
                        </button>
                    </div>
                </div>

                {/* Stats Cards */}
                <div className="grid md:grid-cols-4 gap-4">
                    <div className="card">
                        <p className="text-sm text-gray-600 mb-1">Today's Earnings</p>
                        <p className="text-2xl font-bold text-primary-700">
                            ${userData?.earnings?.today?.toFixed(2) || '0.00'}
                        </p>
                    </div>

                    <div className="card">
                        <p className="text-sm text-gray-600 mb-1">Total Rides</p>
                        <p className="text-2xl font-bold text-primary-700">
                            {userData?.totalRides || 0}
                        </p>
                    </div>

                    <div className="card">
                        <p className="text-sm text-gray-600 mb-1">Rating</p>
                        <p className="text-2xl font-bold text-primary-700">
                            ⭐ {userData?.rating?.toFixed(1) || '5.0'}
                        </p>
                    </div>

                    <div className="card">
                        <p className="text-sm text-gray-600 mb-1">Status</p>
                        <p className={`text-lg font-semibold ${isOnline ? 'text-green-600' : 'text-gray-500'
                            }`}>
                            {isOnline ? '🟢 Online' : '⚪ Offline'}
                        </p>
                    </div>
                </div>

                {/* Vehicle Info */}
                <div className="card">
                    <h3 className="font-semibold mb-3">Your Vehicle</h3>
                    <div className="flex items-center gap-4">
                        <div className="text-4xl">🚗</div>
                        <div>
                            <p className="font-medium">
                                {userData?.vehicleInfo?.make} {userData?.vehicleInfo?.model}
                            </p>
                            <p className="text-sm text-gray-600">
                                {userData?.vehicleInfo?.licensePlate}
                            </p>
                        </div>
                    </div>
                </div>

                {/* Status Message */}
                {isOnline && (
                    <div className="card bg-gradient-to-r from-primary-50 to-accent-50 border-primary-200">
                        <div className="flex items-center gap-3">
                            <div className="p-3 bg-primary-100 rounded-full">
                                <svg className="w-6 h-6 text-primary-600" fill="currentColor" viewBox="0 0 20 20">
                                    <path d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-11a1 1 0 10-2 0v3.586L7.707 9.293a1 1 0 00-1.414 1.414l3 3a1 1 0 001.414 0l3-3a1 1 0 00-1.414-1.414L11 10.586V7z" />
                                </svg>
                            </div>
                            <div>
                                <p className="font-semibold text-primary-900">Waiting for ride requests...</p>
                                <p className="text-sm text-primary-700">
                                    You'll be notified when riders nearby request a ride
                                </p>
                            </div>
                        </div>
                    </div>
                )}

                {!isOnline && (
                    <div className="card bg-gray-50">
                        <p className="text-gray-600 text-center">
                            💡 Turn on "Online" to start receiving ride requests and earning money
                        </p>
                    </div>
                )}
            </div>

            {/* Ride Request Modal */}
            {rideRequests.length > 0 && (
                <RideRequestModal request={rideRequests[0]} />
            )}
        </div>
    );
}
