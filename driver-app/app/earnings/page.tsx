'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { collection, query, where, getDocs, orderBy, limit } from 'firebase/firestore';
import { db } from '@/lib/firebase';

export default function EarningsPage() {
    const { user, userData, loading: authLoading } = useAuth();
    const router = useRouter();
    const [recentRides, setRecentRides] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!authLoading && !user) {
            router.push('/login');
        }
    }, [user, authLoading, router]);

    useEffect(() => {
        if (!user) return;

        const fetchRecentRides = async () => {
            try {
                const ridesQuery = query(
                    collection(db, 'rides'),
                    where('driverId', '==', user.uid),
                    where('status', '==', 'completed'),
                    orderBy('completedAt', 'desc'),
                    limit(10)
                );

                const snapshot = await getDocs(ridesQuery);
                const rides = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
                setRecentRides(rides);
            } catch (error) {
                console.error('Error fetching rides:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchRecentRides();
    }, [user]);

    if (authLoading || loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="spinner h-12 w-12"></div>
            </div>
        );
    }

    if (!user) return null;

    const earnings = userData?.earnings || { today: 0, week: 0, month: 0, total: 0 };

    return (
        <div className="min-h-screen flex flex-col">
            <header className="glass border-b border-white/20 px-4 py-3">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <button
                            onClick={() => router.push('/dashboard')}
                            className="text-gray-600 hover:text-gray-800"
                        >
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                            </svg>
                        </button>
                        <h1 className="text-xl font-bold gradient-text">Earnings</h1>
                    </div>
                </div>
            </header>

            <div className="flex-1 p-4 space-y-4">
                {/* Earnings Cards */}
                <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="card bg-gradient-to-br from-green-500 to-emerald-600 text-white">
                        <p className="text-sm opacity-90 mb-1">Today</p>
                        <p className="text-3xl font-bold">${earnings.today.toFixed(2)}</p>
                    </div>

                    <div className="card bg-gradient-to-br from-blue-500 to-cyan-600 text-white">
                        <p className="text-sm opacity-90 mb-1">This Week</p>
                        <p className="text-3xl font-bold">${earnings.week.toFixed(2)}</p>
                    </div>

                    <div className="card bg-gradient-to-br from-purple-500 to-pink-600 text-white">
                        <p className="text-sm opacity-90 mb-1">This Month</p>
                        <p className="text-3xl font-bold">${earnings.month.toFixed(2)}</p>
                    </div>

                    <div className="card bg-gradient-to-br from-amber-500 to-orange-600 text-white">
                        <p className="text-sm opacity-90 mb-1">Total Earnings</p>
                        <p className="text-3xl font-bold">${earnings.total.toFixed(2)}</p>
                    </div>
                </div>

                {/* Stats */}
                <div className="card">
                    <h3 className="font-semibold mb-4">Performance Stats</h3>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <div>
                            <p className="text-sm text-gray-600">Total Rides</p>
                            <p className="text-2xl font-bold text-primary-700">{userData?.totalRides || 0}</p>
                        </div>
                        <div>
                            <p className="text-sm text-gray-600">Rating</p>
                            <p className="text-2xl font-bold text-primary-700">⭐ {userData?.rating?.toFixed(1) || '5.0'}</p>
                        </div>
                        <div>
                            <p className="text-sm text-gray-600">Avg Per Ride</p>
                            <p className="text-2xl font-bold text-primary-700">
                                ${userData?.totalRides > 0 ? (earnings.total / userData.totalRides).toFixed(2) : '0.00'}
                            </p>
                        </div>
                        <div>
                            <p className="text-sm text-gray-600">Status</p>
                            <p className="text-lg font-semibold text-green-600">✓ Active</p>
                        </div>
                    </div>
                </div>

                {/* Recent Rides */}
                <div className="card">
                    <h3 className="font-semibold mb-4">Recent Rides</h3>

                    {recentRides.length === 0 ? (
                        <p className="text-center text-gray-500 py-8">No completed rides yet</p>
                    ) : (
                        <div className="space-y-3">
                            {recentRides.map((ride) => {
                                const driverEarning = (ride.actualFare || ride.estimatedFare) * 0.8;
                                const date = new Date(ride.completedAt);

                                return (
                                    <div key={ride.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                                        <div className="flex-1">
                                            <div className="flex items-center gap-2 mb-1">
                                                <span className="text-xs font-medium text-gray-600">
                                                    {date.toLocaleDateString()}
                                                </span>
                                                <span className="text-xs text-gray-400">
                                                    {date.toLocaleTimeString()}
                                                </span>
                                            </div>
                                            <p className="text-sm text-gray-700 truncate">
                                                {ride.pickup.address?.slice(0, 30) || 'Pickup'} → {ride.dropoff.address?.slice(0, 30) || 'Dropoff'}
                                            </p>
                                            <p className="text-xs text-gray-500 mt-1">
                                                {ride.distance} km • {ride.paymentMethod}
                                            </p>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-lg font-bold text-primary-700">
                                                +${driverEarning.toFixed(2)}
                                            </p>
                                            <span className="status-badge bg-green-100 text-green-700">
                                                Completed
                                            </span>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
