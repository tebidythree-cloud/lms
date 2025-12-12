
'use client';

import { useState, useEffect, Dispatch, SetStateAction } from 'react';
import { onSnapshot, Query, DocumentData } from 'firebase/firestore';
import type { FirebaseError } from 'firebase/app';

export interface UseCollectionReturn<T> {
  data: T[] | null;
  loading: boolean;
  error: FirebaseError | null;
  setData: Dispatch<SetStateAction<T[] | null>>;
}

export function useCollection<T>(
  q: Query | null
): UseCollectionReturn<T> {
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
  }, [JSON.stringify(q)]); // Safer way to serialize the query for dependency tracking

  return { data, loading, error, setData };
}
