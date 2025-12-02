'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import Link from 'next/link';

export default function RidesPage() {
    const { user, userData, loading: authLoading, signOut } = useAuth();
    const router = useRouter();
    const [rides, setRides] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!authLoading && (!user || userData?.role !== 'admin')) {
            router.push('/');
        }
    }, [user, userData, authLoading, router]);

    useEffect(() => {
        if (!user) return;

        const fetchRides = async () => {
            try {
                const snapshot = await getDocs(collection(db, 'rides'));
                const ridesData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
                ridesData.sort((a, b) => b.createdAt - a.createdAt);
                setRides(ridesData);
            } catch (error) {
                console.error('Error fetching rides:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchRides();
    }, [user]);

    if (authLoading || loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="spinner h-12 w-12"></div>
            </div>
        );
    }

    if (!user || userData?.role !== 'admin') return null;

    return (
        <div className="min-h-screen">
            <aside className="fixed left-0 top-0 bottom-0 w-64 bg-white border-r border-gray-200 p-6">
                <div className="mb-8">
                    <h1 className="text-2xl font-bold bg-gradient-to-r from-primary-600 to-pink-600 bg-clip-text text-transparent">
                        RideShare Admin
                    </h1>
                </div>

                <nav className="space-y-2">
                    <Link href="/dashboard" className="block px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg">
                        Dashboard
                    </Link>
                    <Link href="/users" className="block px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg">
                        Users
                    </Link>
                    <Link href="/drivers" className="block px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg">
                        Drivers
                    </Link>
                    <Link href="/rides" className="block px-4 py-2 bg-primary-100 text-primary-700 rounded-lg font-medium">
                        Rides
                    </Link>
                </nav>

                <div className="absolute bottom-6 left-6 right-6">
                    <button onClick={signOut} className="w-full px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg text-sm">
                        Logout
                    </button>
                </div>
            </aside>

            <main className="ml-64 p-8">
                <div className="mb-8">
                    <h2 className="text-3xl font-bold mb-2">All Rides</h2>
                    <p className="text-gray-600">Monitor all platform rides</p>
                </div>

                <div className="card">
                    {rides.length === 0 ? (
                        <p className="text-center text-gray-500 py-8">No rides yet</p>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">ID</th>
                                        <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Date</th>
                                        <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Route</th>
                                        <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Fare</th>
                                        <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Payment</th>
                                        <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Status</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-200">
                                    {rides.map((ride) => (
                                        <tr key={ride.id} className="hover:bg-gray-50">
                                            <td className="px-4 py-3 text-sm font-mono text-gray-600">
                                                {ride.id.slice(0, 8)}
                                            </td>
                                            <td className="px-4 py-3 text-sm text-gray-700">
                                                {new Date(ride.createdAt).toLocaleString()}
                                            </td>
                                            <td className="px-4 py-3 text-sm text-gray-700">
                                                <div className="max-w-xs truncate">
                                                    {ride.pickup.address || 'Unknown'} → {ride.dropoff.address || 'Unknown'}
                                                </div>
                                                <div className="text-xs text-gray-500">{ride.distance} km</div>
                                            </td>
                                            <td className="px-4 py-3 text-sm font-semibold text-gray-900">
                                                ${(ride.actualFare || ride.estimatedFare).toFixed(2)}
                                            </td>
                                            <td className="px-4 py-3 text-sm text-gray-700 capitalize">
                                                {ride.paymentMethod}
                                            </td>
                                            <td className="px-4 py-3">
                                                <span className={`badge ${ride.status === 'completed' ? 'bg-green-100 text-green-700' :
                                                        ride.status === 'in_progress' ? 'bg-blue-100 text-blue-700' :
                                                            ride.status === 'cancelled' ? 'bg-red-100 text-red-700' :
                                                                'bg-yellow-100 text-yellow-700'
                                                    }`}>
                                                    {ride.status.replace('_', ' ')}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
}
