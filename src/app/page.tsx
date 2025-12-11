
import { redirect } from 'next/navigation'

export default function RootPage() {
  // For a real app, you'd have logic here to check for authentication
  // and redirect to /login if the user is not authenticated.
  // For this MVP, we'll redirect straight to the dashboard.
  redirect('/dashboard')
}
