
import { redirect } from 'next/navigation'

export default function RootPage() {
  // For a real app, you'd have logic here to check for authentication
  // and redirect to the correct route group based on user role.
  // For now, we'll redirect straight to the admin dashboard.
  redirect('/dashboard')
}
