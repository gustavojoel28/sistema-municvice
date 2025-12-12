
'use client';

import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { User as FirebaseUser } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { useAuth, useFirestore } from '@/firebase';
import type { UserProfile, User as AppUser } from '@/lib/types';
import { Loader2 } from 'lucide-react';

interface AuthContextType {
  user: AppUser | null;
  firebaseUser: FirebaseUser | null;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const auth = useAuth();
  const firestore = useFirestore();
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged(async (user) => {
      setIsLoading(true);
      setFirebaseUser(user);
      if (user) {
        // User is signed in, now fetch their custom profile from /users/{auth_uid}
        const userProfileRef = doc(firestore, 'users', user.uid);
        const userProfileSnap = await getDoc(userProfileRef);
        if (userProfileSnap.exists()) {
          setUserProfile(userProfileSnap.data() as UserProfile);
        } else {
          // This can happen if the user record exists in Auth but not in Firestore users collection yet.
          console.warn("User profile not found in Firestore for UID:", user.uid);
          setUserProfile(null);
        }
      } else {
        // User is signed out
        setUserProfile(null);
      }
      setIsLoading(false);
    });
    return () => unsubscribe();
  }, [auth, firestore]);

  // Our application's user object, constructed from the Firestore profile
  const appUser: AppUser | null = userProfile ? {
    uid: userProfile.uid, // We use the UID from the Firestore document
    name: userProfile.displayName,
    email: userProfile.email,
    role: userProfile.role,
    avatar: userProfile.avatarUrl,
  } : null;

  if (isLoading) {
    return (
      <div className="flex h-screen w-full items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <AuthContext.Provider value={{ user: appUser, firebaseUser, isLoading: false }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuthContext() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuthContext must be used within an AuthProvider');
  }
  return context;
}
