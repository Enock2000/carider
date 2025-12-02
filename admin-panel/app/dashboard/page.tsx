'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { collection, getDocs, query, where, orderBy, limit } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import Link from 'next/link';

export default function DashboardPage() {
    const { user, userData, loading: authLoading, signOut } = useAuth();
    const router = useRouter();
    const [stats, setStats] = useState({
        totalRides: 0,
        totalRevenue: 0,
        activeRiders: 0,
        activeDrivers: 0,
        onlineDrivers: 0,
        ridesInProgress: 0,
        ridesToday: 0,
        revenueToday: 0,
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!authLoading && !user) {
            router.push('/');
        }
    }, [user, authLoading, router]);

    useEffect(() => {
        if (!user || userData?.role !== 'admin') return;

        const fetchStats = async () => {
            try {
                // Get total rides
                const ridesSnapshot = await getDocs(collection(db, 'rides'));
                const rides = ridesSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

                const totalRides = rides.length;
                const totalRevenue = rides
                    .filter((r: any) => r.status === 'completed')
                    .reduce((sum: number, r: any) => sum + (r.actualFare || r.estimatedFare || 0), 0);

                // Get active users
                const ridersSnapshot = await getDocs(collection(db, 'riders'));
                const driversSnapshot = await getDocs(collection(db, 'drivers'));

                const activeDrivers = driversSnapshot.docs.filter(
                    doc => doc.data().status === 'approved'
                ).length;

                const onlineDrivers = driversSnapshot.docs.filter(
                    doc => doc.data().isOnline === true
                ).length;

                const ridesInProgress = rides.filter(
                    (r: any) => ['requested', 'accepted', 'in_progress'].includes(r.status)
                ).length;

                // Today's stats
                const todayStart = new Date();
                todayStart.setHours(0, 0, 0, 0);
                const todayTimestamp = todayStart.getTime();

                const todayRides = rides.filter((r: any) => r.createdAt >= todayTimestamp);
                const ridesToday = todayRides.length;
                const revenueToday = todayRides
                    .filter((r: any) => r.status === 'completed')
                    .reduce((sum: number, r: any) => sum + (r.actualFare || r.estimatedFare || 0), 0);

                setStats({
                    totalRides,
                    totalRevenue,
                    activeRiders: ridersSnapshot.size,
                    activeDrivers,
                    onlineDrivers,
                    ridesInProgress,
                    ridesToday,
                    revenueToday,
                });
            } catch (error) {
                console.error('Error fetching stats:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchStats();
    }, [user, userData]);

    if (authLoading || loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="spinner h-12 w-12"></div>
            </div>
        );
    }

    if (!user || userData?.role !== 'admin') {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="card">
                    <h2 className="text-xl font-bold mb-2">Access Denied</h2>
                    <p className="text-gray-600 mb-4">You do not have admin privileges</p>
                    <button onClick={signOut} className="btn-secondary">Logout</button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen">
            {/* Sidebar */}
            <aside className="fixed left-0 top-0 bottom-0 w-64 bg-white border-r border-gray-200 p-6">
                <div className="mb-8">
                    <h1 className="text-2xl font-bold bg-gradient-to-r from-primary-600 to-pink-600 bg-clip-text text-transparent">
                        RideShare Admin
                    </h1>
                </div>

                <nav className="space-y-2">
                    <Link
                        href="/dashboard"
                        className="block px-4 py-2 bg-primary-100 text-primary-700 rounded-lg font-medium"
                    >
                        Dashboard
                    </Link>
                    <Link
                        href="/users"
                        className="block px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg"
                    >
                        Users
                    </Link>
                    <Link
                        href="/drivers"
                        className="block px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg"
                    >
                        Drivers
                    </Link>
                    <Link
                        href="/rides"
                        className="block px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg"
                    >
                        Rides
                    </Link>
                </nav>

                <div className="absolute bottom-6 left-6 right-6">
                    <button
                        onClick={signOut}
                        className="w-full px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg text-sm"
                    >
                        Logout
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="ml-64 p-8">
                <div className="mb-8">
                    <h2 className="text-3xl font-bold mb-2">Dashboard</h2>
                    <p className="text-gray-600">Platform overview and key metrics</p>
                </div>

                {/* Stats Grid */}
                <div className="grid md:grid-cols-4 gap-6 mb-8">
                    <div className="card bg-gradient-to-br from-blue-500 to-purple-600 text-white">
                        <p className="text-sm opacity-90 mb-1">Total Rides</p>
                        <p className="text-4xl font-bold">{stats.totalRides}</p>
                    </div>

                    <div className="card bg-gradient-to-br from-green-500 to-teal-600 text-white">
                        <p className="text-sm opacity-90 mb-1">Total Revenue</p>
                        <p className="text-4xl font-bold">${stats.totalRevenue.toFixed(0)}</p>
                    </div>

                    <div className="card bg-gradient-to-br from-orange-500 to-red-600 text-white">
                        <p className="text-sm opacity-90 mb-1">Active Riders</p>
                        <p className="text-4xl font-bold">{stats.activeRiders}</p>
                    </div>

                    <div className="card bg-gradient-to-br from-purple-500 to-pink-600 text-white">
                        <p className="text-sm opacity-90 mb-1">Active Drivers</p>
                        <p className="text-4xl font-bold">{stats.activeDrivers}</p>
                    </div>
                </div>

                {/* Today's Stats */}
                <div className="grid md:grid-cols-4 gap-6 mb-8">
                    <div className="card">
                        <p className="text-sm text-gray-600 mb-1">Rides Today</p>
                        <p className="text-2xl font-bold text-primary-700">{stats.ridesToday}</p>
                    </div>

                    <div className="card">
                        <p className="text-sm text-gray-600 mb-1">Revenue Today</p>
                        <p className="text-2xl font-bold text-primary-700">${stats.revenueToday.toFixed(2)}</p>
                    </div>

                    <div className="card">
                        <p className="text-sm text-gray-600 mb-1">Online Drivers</p>
                        <p className="text-2xl font-bold text-green-600">{stats.onlineDrivers}</p>
                    </div>

                    <div className="card">
                        <p className="text-sm text-gray-600 mb-1">Rides in Progress</p>
                        <p className="text-2xl font-bold text-blue-600">{stats.ridesInProgress}</p>
                    </div>
                </div>

                {/* Quick Actions */}
                <div className="grid md:grid-cols-3 gap-6">
                    <Link href="/users" className="card hover:shadow-lg transition-shadow">
                        <h3 className="font-semibold mb-2">👥 Manage Users</h3>
                        <p className="text-sm text-gray-600">View and manage riders</p>
                    </Link>

                    <Link href="/drivers" className="card hover:shadow-lg transition-shadow">
                        <h3 className="font-semibold mb-2">🚗 Manage Drivers</h3>
                        <p className="text-sm text-gray-600">Approve and monitor drivers</p>
                    </Link>

                    <Link href="/rides" className="card hover:shadow-lg transition-shadow">
                        <h3 className="font-semibold mb-2">🗺️ View All Rides</h3>
                        <p className="text-sm text-gray-600">Monitor platform activity</p>
                    </Link>
                </div>
            </main>
        </div>
    );
}
