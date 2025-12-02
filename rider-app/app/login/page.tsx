'use client';

import { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import Link from 'next/link';

export default function LoginPage() {
    const searchParams = useSearchParams();
    const initialTab = searchParams.get('tab') === 'signup' ? 'signup' : 'login';

    const [tab, setTab] = useState<'login' | 'signup'>(initialTab);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [name, setName] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const { signIn, signUp } = useAuth();
    const router = useRouter();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            if (tab === 'login') {
                await signIn(email, password);
            } else {
                if (!name) {
                    throw new Error('Name is required');
                }
                await signUp(email, password, name);
            }
            router.push('/home');
        } catch (err: any) {
            setError(err.message || 'An error occurred');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center p-4">
            <div className="w-full max-w-md">
                <div className="glass rounded-3xl p-8 shadow-glass-lg animate-slide-up">
                    {/* Header */}
                    <div className="text-center mb-8">
                        <h1 className="text-3xl font-bold gradient-text mb-2">
                            {tab === 'login' ? 'Welcome Back' : 'Create Account'}
                        </h1>
                        <p className="text-gray-600">
                            {tab === 'login' ? 'Sign in to continue' : 'Sign up to get started'}
                        </p>
                    </div>

                    {/* Tab Switcher */}
                    <div className="flex gap-2 p-1 bg-gray-100 rounded-xl mb-6">
                        <button
                            onClick={() => setTab('login')}
                            className={`flex-1 py-2 px-4 rounded-lg font-medium transition-all ${tab === 'login'
                                    ? 'bg-white shadow-md text-primary-600'
                                    : 'text-gray-600 hover:text-gray-800'
                                }`}
                        >
                            Login
                        </button>
                        <button
                            onClick={() => setTab('signup')}
                            className={`flex-1 py-2 px-4 rounded-lg font-medium transition-all ${tab === 'signup'
                                    ? 'bg-white shadow-md text-primary-600'
                                    : 'text-gray-600 hover:text-gray-800'
                                }`}
                        >
                            Sign Up
                        </button>
                    </div>

                    {/* Form */}
                    <form onSubmit={handleSubmit} className="space-y-4">
                        {tab === 'signup' && (
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Full Name
                                </label>
                                <input
                                    type="text"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    className="input"
                                    placeholder="John Doe"
                                    required
                                />
                            </div>
                        )}

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Email
                            </label>
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="input"
                                placeholder="you@example.com"
                                required
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Password
                            </label>
                            <input
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="input"
                                placeholder="••••••••"
                                required
                                minLength={6}
                            />
                        </div>

                        {error && (
                            <div className="p-3 bg-red-100 border border-red-300 text-red-700 rounded-lg text-sm">
                                {error}
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full btn-primary"
                        >
                            {loading ? (
                                <span className="flex items-center justify-center">
                                    <div className="spinner h-5 w-5 mr-2"></div>
                                    Processing...
                                </span>
                            ) : (
                                tab === 'login' ? 'Sign In' : 'Create Account'
                            )}
                        </button>
                    </form>

                    {/* Footer */}
                    <div className="mt-6 text-center">
                        <Link href="/" className="text-sm text-primary-600 hover:text-primary-700">
                            ← Back to Home
                        </Link>
                    </div>
                </div>
            </div>

            {/* Decorative elements */}
            <div className="fixed top-20 right-10 w-64 h-64 bg-primary-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse-slow"></div>
            <div className="fixed bottom-20 left-10 w-64 h-64 bg-secondary-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse-slow" style={{ animationDelay: '1s' }}></div>
        </div>
    );
}
