import { redirect } from 'next/navigation';

export default function MarketingLoginPage() {
  // This page is no longer in use and caused a build error.
  // Redirecting to the correct login page to resolve the conflict.
  redirect('/login');
}
