'use client';

import { useState, useEffect, createContext, useContext } from 'react';
import {
    User,
    signInWithEmailAndPassword,
    createUserWithEmailAndPassword,
    signOut as firebaseSignOut,
    onAuthStateChanged,
} from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { auth, db } from '@/lib/firebase';

interface AuthContextType {
    user: User | null;
    userData: any | null;
    loading: boolean;
    signIn: (email: string, password: string) => Promise<void>;
    signUp: (email: string, password: string, name: string, vehicleInfo: any) => Promise<void>;
    signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
    user: null,
    userData: null,
    loading: true,
    signIn: async () => { },
    signUp: async () => { },
    signOut: async () => { },
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [userData, setUserData] = useState<any | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, async (user) => {
            setUser(user);

            if (user) {
                const driverDoc = await getDoc(doc(db, 'drivers', user.uid));
                if (driverDoc.exists()) {
                    setUserData(driverDoc.data());
                }
            } else {
                setUserData(null);
            }

            setLoading(false);
        });

        return unsubscribe;
    }, []);

    const signIn = async (email: string, password: string) => {
        await signInWithEmailAndPassword(auth, email, password);
    };

    const signUp = async (email: string, password: string, name: string, vehicleInfo: any) => {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;

        await setDoc(doc(db, 'drivers', user.uid), {
            id: user.uid,
            email: user.email,
            name,
            role: 'driver',
            vehicleInfo,
            rating: 5,
            totalRides: 0,
            isOnline: false,
            isAvailable: false,
            earnings: {
                today: 0,
                week: 0,
                month: 0,
                total: 0,
            },
            status: 'pending',
            createdAt: Date.now(),
            updatedAt: Date.now(),
        });

        await setDoc(doc(db, 'users', user.uid), {
            id: user.uid,
            email: user.email,
            name,
            role: 'driver',
            createdAt: Date.now(),
            updatedAt: Date.now(),
        });
    };

    const signOut = async () => {
        await firebaseSignOut(auth);
        setUserData(null);
    };

    return (
        <AuthContext.Provider value= {{ user, userData, loading, signIn, signUp, signOut }
}>
    { children }
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
