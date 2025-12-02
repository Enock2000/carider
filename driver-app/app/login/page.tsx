'use client';

import { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';

export default function LoginPage() {
    const searchParams = useSearchParams();
    const initialTab = searchParams.get('tab') === 'signup' ? 'signup' : 'login';

    const [tab, setTab] = useState<'login' | 'signup'>(initialTab);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [name, setName] = useState('');
    const [vehicleMake, setVehicleMake] = useState('');
    const [vehicleModel, setVehicleModel] = useState('');
    const [vehiclePlate, setVehiclePlate] = useState('');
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
                if (!name || !vehicleMake || !vehicleModel || !vehiclePlate) {
                    throw new Error('All fields are required');
                }

                const vehicleInfo = {
                    make: vehicleMake,
                    model: vehicleModel,
                    year: 2020,
                    color: 'Black',
                    licensePlate: vehiclePlate,
                    type: 'sedan' as const,
                };

                await signUp(email, password, name, vehicleInfo);
            }
            router.push('/dashboard');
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
                    <div className="text-center mb-8">
                        <div className="text-4xl mb-2">🚗</div>
                        <h1 className="text-3xl font-bold gradient-text mb-2">
                            {tab === 'login' ? 'Welcome Back Driver' : 'Become a Driver'}
                        </h1>
                        <p className="text-gray-600">
                            {tab === 'login' ? 'Sign in to start driving' : 'Sign up and start earning'}
                        </p>
                    </div>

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

                    <form onSubmit={handleSubmit} className="space-y-4">
                        {tab === 'signup' && (
                            <>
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

                                <div className="grid grid-cols-2 gap-3">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Vehicle Make
                                        </label>
                                        <input
                                            type="text"
                                            value={vehicleMake}
                                            onChange={(e) => setVehicleMake(e.target.value)}
                                            className="input"
                                            placeholder="Toyota"
                                            required
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Model
                                        </label>
                                        <input
                                            type="text"
                                            value={vehicleModel}
                                            onChange={(e) => setVehicleModel(e.target.value)}
                                            className="input"
                                            placeholder="Camry"
                                            required
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        License Plate
                                    </label>
                                    <input
                                        type="text"
                                        value={vehiclePlate}
                                        onChange={(e) => setVehiclePlate(e.target.value)}
                                        className="input"
                                        placeholder="ABC 1234"
                                        required
                                    />
                                </div>
                            </>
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
                                placeholder="driver@example.com"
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
                                tab === 'login' ? 'Sign In' : 'Create Driver Account'
                            )}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
}
