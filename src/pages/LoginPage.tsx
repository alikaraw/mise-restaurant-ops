import LogoPanel from '../features/login/LogoPanel'
import LoginForm from '../features/login/LoginForm'

export default function LoginPage() {
  function handleLogin(username: string, password: string, remember: boolean) {
    console.log('login', { username, passwordLength: password.length, remember })
  }

  function handleGuestLogin() {
    console.log('guest login')
  }

  return (
    <main className="flex min-h-dvh flex-col md:flex-row">
      <title>כניסה ל-Mise</title>

      <LogoPanel />

      <div className="flex flex-1 items-center justify-center bg-cream p-4 md:px-6 md:py-12 md:short:py-4">
        <LoginForm onSubmit={handleLogin} onGuestLogin={handleGuestLogin} />
      </div>
    </main>
  )
}
