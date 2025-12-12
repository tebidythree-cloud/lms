'use client';

import { useState, useEffect } from 'react';
import { onSnapshot, Query, DocumentData, collection, query, where, getDocs, Firestore } from 'firebase/firestore';
import type { FirebaseError } from 'firebase/app';
import { useFirestore } from '@/firebase/provider';

export interface UseCollectionOptions {
  // Define any options here, e.g., filters
}

export function useCollection<T>(
  q: Query | null,
  options?: UseCollectionOptions
) {
  const [data, setData] = useState<T[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<FirebaseError | null>(null);

  useEffect(() => {
    if (q === null) {
        setData([]);
        setLoading(false);
        return;
    }

    setLoading(true);

    const unsubscribe = onSnapshot(
      q,
      (querySnapshot) => {
        const documents = querySnapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        })) as T[];
        setData(documents);
        setLoading(false);
      },
      (err) => {
        setError(err);
        console.error("Error fetching collection: ", err);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [JSON.stringify(q)]); // Basic dependency check

  return { data, loading, error };
}
