
'use client';

import { getAuth } from '@/app/auth/actions';
import { useState, useEffect } from 'react';

type User = { name: string; role: string; };

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    async function fetchAuth() {
      const { user: userName, role } = await getAuth();
      if (userName && role) {
        setUser({ name: userName, role });
      }
    }
    fetchAuth();
  }, []);

  return { user };
}
