import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { useAuth } from '../features/auth/AuthProvider'
import LogoPanel from '../features/login/LogoPanel'
import LoginForm from '../features/login/LoginForm'
import { homePathFor, signInWithUsername } from '../lib/auth'

const errorMessages = {
  invalid: 'שם המשתמש או הסיסמה לא נכונים.',
  unknown: 'משהו השתבש, נסה שוב.',
}

export default function LoginPage() {
  const navigate = useNavigate()
  const { session, profile } = useAuth()
  const [error, setError] = useState<string>()
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleLogin(username: string, password: string, remember: boolean) {
    setError(undefined)
    setIsSubmitting(true)

    const result = await signInWithUsername(username, password, remember)

    if (result.ok) {
      // Stay in "loading" until the next page shows, so the button doesn't flicker back.
      navigate(homePathFor(result.profile.role), { replace: true })
      return
    }

    setError(errorMessages[result.reason])
    setIsSubmitting(false)
  }

  function handleGuestLogin() {
    // Still open: how the demo account signs in.
    console.log('guest login')
  }

  // Already signed in (e.g. "remember me" from last time): no reason to see the login page.
  if (session && profile && !isSubmitting) {
    return <Navigate to={homePathFor(profile.role)} replace />
  }

  return (
    <main className="flex min-h-dvh flex-col md:flex-row">
      <title>כניסה ל-Mise</title>

      <LogoPanel />

      <div className="flex flex-1 items-center justify-center bg-cream p-4 md:px-6 md:py-12 md:short:py-4">
        <LoginForm onSubmit={handleLogin} onGuestLogin={handleGuestLogin} error={error} isLoading={isSubmitting} />
      </div>
    </main>
  )
}
