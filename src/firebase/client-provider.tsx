'use client';

import { FirebaseApp } from 'firebase/app';
import { Auth } from 'firebase/auth';
import { Firestore } from 'firebase/firestore';
import { ReactNode, useEffect, useState } from 'react';

import { FirebaseProvider, FirebaseContext } from '@/firebase/provider';
import { initializeFirebase } from '@/firebase';

export function FirebaseClientProvider({ children }: { children: ReactNode }) {
  const [firebase, setFirebase] = useState<FirebaseContext | null>(null);

  useEffect(() => {
    const init = async () => {
      const { app, auth, firestore } = initializeFirebase();
      setFirebase({
        app,
        auth,
        firestore,
      });
    };
    init();
  }, []);

  if (!firebase) {
    // You can return a loader here
    return null;
  }

  return <FirebaseProvider value={firebase}>{children}</FirebaseProvider>;
}
