'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import Link from 'next/link';

export default function HomePage() {
    const { user, loading } = useAuth();
    const router = useRouter();

    useEffect(() => {
        if (!loading && user) {
            router.push('/home');
        }
    }, [user, loading, router]);

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="spinner h-12 w-12"></div>
            </div>
        );
    }

    return (
        <div className="min-h-screen flex flex-col items-center justify-center p-4">
            <div className="max-w-4xl w-full text-center space-y-8 animate-fade-in">
                {/* Hero Section */}
                <div className="space-y-4">
                    <h1 className="text-6xl md:text-7xl font-bold gradient-text">
                        RideShare
                    </h1>
                    <p className="text-xl md:text-2xl text-gray-600">
                        Your ride, just a tap away
                    </p>
                </div>

                {/* Features */}
                <div className="grid md:grid-cols-3 gap-6 mt-12">
                    <div className="card animate-slide-up">
                        <div className="text-4xl mb-3">🚗</div>
                        <h3 className="text-lg font-semibold mb-2">Fast Pickup</h3>
                        <p className="text-gray-600">Get matched with nearby drivers in seconds</p>
                    </div>

                    <div className="card animate-slide-up" style={{ animationDelay: '0.1s' }}>
                        <div className="text-4xl mb-3">💳</div>
                        <h3 className="text-lg font-semibold mb-2">Easy Payment</h3>
                        <p className="text-gray-600">Multiple payment options for your convenience</p>
                    </div>

                    <div className="card animate-slide-up" style={{ animationDelay: '0.2s' }}>
                        <div className="text-4xl mb-3">📍</div>
                        <h3 className="text-lg font-semibold mb-2">Live Tracking</h3>
                        <p className="text-gray-600">Track your driver in real-time on the map</p>
                    </div>
                </div>

                {/* CTA Buttons */}
                <div className="flex flex-col sm:flex-row gap-4 justify-center mt-12">
                    <Link href="/login" className="btn-primary">
                        Get Started
                    </Link>
                    <Link href="/login?tab=signup" className="btn-secondary">
                        Sign Up
                    </Link>
                </div>

                {/* Decorative gradient orbs */}
                <div className="fixed top-20 left-10 w-72 h-72 bg-primary-400 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse-slow"></div>
                <div className="fixed bottom-20 right-10 w-72 h-72 bg-secondary-400 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse-slow" style={{ animationDelay: '1s' }}></div>
            </div>
        </div>
    );
}
