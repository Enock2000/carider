'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { collection, getDocs, doc, updateDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import Link from 'next/link';

export default function DriversPage() {
    const { user, userData, loading: authLoading, signOut } = useAuth();
    const router = useRouter();
    const [drivers, setDrivers] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState<'all' | 'pending' | 'approved' | 'suspended'>('all');

    useEffect(() => {
        if (!authLoading && (!user || userData?.role !== 'admin')) {
            router.push('/');
        }
    }, [user, userData, authLoading, router]);

    useEffect(() => {
        if (!user) return;

        const fetchDrivers = async () => {
            try {
                const snapshot = await getDocs(collection(db, 'drivers'));
                const driversData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
                setDrivers(driversData);
            } catch (error) {
                console.error('Error fetching drivers:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchDrivers();
    }, [user]);

    const handleStatusChange = async (driverId: string, newStatus: string) => {
        try {
            await updateDoc(doc(db, 'drivers', driverId), {
                status: newStatus,
                updatedAt: Date.now(),
            });

            setDrivers(drivers.map(d =>
                d.id === driverId ? { ...d, status: newStatus } : d
            ));
        } catch (error) {
            console.error('Error updating driver status:', error);
            alert('Failed to update driver status');
        }
    };

    const filteredDrivers = drivers.filter(d =>
        filter === 'all' ? true : d.status === filter
    );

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
                    <Link href="/drivers" className="block px-4 py-2 bg-primary-100 text-primary-700 rounded-lg font-medium">
                        Drivers
                    </Link>
                    <Link href="/rides" className="block px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg">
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
                    <h2 className="text-3xl font-bold mb-2">Drivers</h2>
                    <p className="text-gray-600">Manage driver accounts and approvals</p>
                </div>

                {/* Filter */}
                <div className="flex gap-2 mb-6">
                    <button
                        onClick={() => setFilter('all')}
                        className={`px-4 py-2 rounded-lg ${filter === 'all' ? 'btn-primary' : 'btn-secondary'}`}
                    >
                        All ({drivers.length})
                    </button>
                    <button
                        onClick={() => setFilter('pending')}
                        className={`px-4 py-2 rounded-lg ${filter === 'pending' ? 'btn-primary' : 'btn-secondary'}`}
                    >
                        Pending ({drivers.filter(d => d.status === 'pending').length})
                    </button>
                    <button
                        onClick={() => setFilter('approved')}
                        className={`px-4 py-2 rounded-lg ${filter === 'approved' ? 'btn-primary' : 'btn-secondary'}`}
                    >
                        Approved ({drivers.filter(d => d.status === 'approved').length})
                    </button>
                    <button
                        onClick={() => setFilter('suspended')}
                        className={`px-4 py-2 rounded-lg ${filter === 'suspended' ? 'btn-primary' : 'btn-secondary'}`}
                    >
                        Suspended ({drivers.filter(d => d.status === 'suspended').length})
                    </button>
                </div>

                {/* Drivers List */}
                <div className="card">
                    {filteredDrivers.length === 0 ? (
                        <p className="text-center text-gray-500 py-8">No drivers found</p>
                    ) : (
                        <div className="space-y-4">
                            {filteredDrivers.map((driver) => (
                                <div key={driver.id} className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50">
                                    <div className="flex items-start justify-between">
                                        <div className="flex-1">
                                            <div className="flex items-center gap-3 mb-2">
                                                <h3 className="font-semibold text-lg">{driver.name}</h3>
                                                <span className={`badge ${driver.status === 'approved' ? 'bg-green-100 text-green-700' :
                                                        driver.status === 'pending' ? 'bg-yellow-100 text-yellow-700' :
                                                            'bg-red-100 text-red-700'
                                                    }`}>
                                                    {driver.status}
                                                </span>
                                                {driver.isOnline && (
                                                    <span className="badge bg-blue-100 text-blue-700">
                                                        🟢 Online
                                                    </span>
                                                )}
                                            </div>

                                            <p className="text-sm text-gray-600 mb-2">{driver.email}</p>

                                            <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-sm text-gray-700">
                                                <p>🚗 {driver.vehicleInfo?.make} {driver.vehicleInfo?.model}</p>
                                                <p>🔢 {driver.vehicleInfo?.licensePlate}</p>
                                                <p>⭐ Rating: {driver.rating.toFixed(1)}</p>
                                                <p>🎯 Rides: {driver.totalRides}</p>
                                            </div>
                                        </div>

                                        <div className="flex gap-2">
                                            {driver.status !== 'approved' && (
                                                <button
                                                    onClick={() => handleStatusChange(driver.id, 'approved')}
                                                    className="px-4 py-2 bg-green-600 text-white rounded-lg text-sm hover:bg-green-700"
                                                >
                                                    Approve
                                                </button>
                                            )}
                                            {driver.status !== 'suspended' && (
                                                <button
                                                    onClick={() => handleStatusChange(driver.id, 'suspended')}
                                                    className="px-4 py-2 bg-red-600 text-white rounded-lg text-sm hover:bg-red-700"
                                                >
                                                    Suspend
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
}
