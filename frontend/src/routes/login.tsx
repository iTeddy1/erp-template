import { LoginForm } from '@/features/auth/components/LoginForm'
import { createFileRoute, redirect } from '@tanstack/react-router'

export const Route = createFileRoute('/login')({
  // Redirect to home if already authenticated
  beforeLoad: () => {
    // Check if user is already logged in
    const token = localStorage.getItem('accessToken')
    if (token) {
      redirect({ to: '/' })
    }
  },
  component: LoginPage,
})

function LoginPage() {
  return <LoginForm />
}
