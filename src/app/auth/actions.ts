'use server';

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

export type Role = 'admin' | 'trainee' | 'partner' | 'none';

type User = {
  name: string;
  role: Role;
};

// Mock user data for simulation
const MOCK_USERS: Record<Role, User> = {
  admin: { name: 'Admin User', role: 'admin' },
  trainee: { name: 'Trainee User', role: 'trainee' },
  partner: { name: 'Partner User', role: 'partner' },
  none: { name: 'Guest', role: 'none' },
};

/**
 * Simulates signing in with a specific role.
 * In a real app, this would involve Firebase Auth.
 */
export async function signInWithRole(role: Role) {
  if (role === 'none') {
    await signOut();
    return;
  }
  
  const user = MOCK_USERS[role];
  const sessionData = {
    user: user.name,
    role: user.role,
    isLoggedIn: true,
  };

  // Set a cookie to simulate a session
  cookies().set('session', JSON.stringify(sessionData), {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    maxAge: 60 * 60 * 24 * 7, // One week
    path: '/',
  });

  // Redirect based on role
  switch (role) {
    case 'admin':
      redirect('/dashboard');
      break;
    case 'trainee':
      redirect('/learn');
      break;
    case 'partner':
      redirect('/portal');
      break;
    default:
      redirect('/login');
      break;
  }
}

/**
 * Signs the user out by clearing the session cookie.
 */
export async function signOut() {
  cookies().delete('session');
  redirect('/login');
}

/**
 * Gets authentication status and user role from the session cookie.
 * In a real app, this would verify a JWT from Firebase.
 */
export async function getAuth() {
  const sessionCookie = cookies().get('session');

  if (!sessionCookie) {
    return { user: null, role: 'none' as Role };
  }

  try {
    const sessionData = JSON.parse(sessionCookie.value);
    if (sessionData.isLoggedIn) {
      return { user: sessionData.user, role: sessionData.role as Role };
    }
    return { user: null, role: 'none' as Role };
  } catch {
    return { user: null, role: 'none' as Role };
  }
}
