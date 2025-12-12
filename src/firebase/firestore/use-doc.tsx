'use client';

import { useState, useEffect, Dispatch, SetStateAction } from 'react';
import { onSnapshot, DocumentReference, DocumentData } from 'firebase/firestore';
import type { FirebaseError } from 'firebase/app';

export function useDoc<T>(
  ref: DocumentReference<DocumentData> | null
) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<FirebaseError | null>(null);

  useEffect(() => {
    if (ref === null) {
      setData(null);
      setLoading(false);
      return;
    }

    setLoading(true);
    const unsubscribe = onSnapshot(
      ref,
      (doc) => {
        if (doc.exists()) {
          setData({ id: doc.id, ...doc.data() } as T);
        } else {
          setData(null);
        }
        setLoading(false);
      },
      (err) => {
        setError(err);
        console.error("Error fetching document: ", err);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [ref?.path]); // Use ref.path for a stable dependency

  return { data, loading, error, setData: setData as Dispatch<SetStateAction<T | null>> };
}
