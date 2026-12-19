import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import Alert from '../../components/ui/Alert'
import Button from '../../components/ui/Button'
import Checkbox from '../../components/ui/Checkbox'
import Spinner from '../../components/ui/Spinner'
import TextField from '../../components/ui/TextField'
import GuestLogin from './GuestLogin'

const isDemoMode = import.meta.env.VITE_APP_MODE === 'demo'

type LoginFormProps = {
  onSubmit: (username: string, password: string, remember: boolean) => void
  onGuestLogin: () => void
  /** Error from the server, e.g. wrong username or password */
  error?: string
  isLoading?: boolean
}

type FieldErrors = { username?: string; password?: string }

export default function LoginForm({ onSubmit, onGuestLogin, error, isLoading = false }: LoginFormProps) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [remember, setRemember] = useState(true)
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const errors: FieldErrors = {}
    if (!username.trim()) errors.username = 'יש להזין שם משתמש'
    if (!password) errors.password = 'יש להזין סיסמה'
    setFieldErrors(errors)
    if (errors.username || errors.password) return

    onSubmit(username.trim(), password, remember)
  }

  return (
    <form
      noValidate
      onSubmit={handleSubmit}
      className="flex w-full max-w-[440px] flex-col gap-4 rounded-2xl bg-surface px-5 py-7 shadow-[0_1px_2px_rgba(60,40,20,.06),0_12px_32px_rgba(60,40,20,.08)] md:gap-5 md:px-10 md:py-11 md:short:gap-3 md:short:py-6"
    >
      <div className="flex flex-col gap-1.5">
        <h1 className="font-heading text-[26px] font-bold leading-tight text-brand-red md:text-[32px]">
          כניסה למערכת
        </h1>
        <p className="text-base leading-normal text-muted">התחבר ל-Mise עם שם המשתמש והסיסמה שלך.</p>
      </div>

      <TextField
        label="שם משתמש"
        type="text"
        dir="ltr"
        className="text-left"
        autoComplete="username"
        autoCapitalize="none"
        autoCorrect="off"
        spellCheck={false}
        value={username}
        onChange={(event) => setUsername(event.target.value)}
        error={fieldErrors.username}
      />

      <TextField
        label="סיסמה"
        type="password"
        dir="ltr"
        autoComplete="current-password"
        value={password}
        onChange={(event) => setPassword(event.target.value)}
        error={fieldErrors.password}
        labelAction={
          <Link
            to="/forgot-password"
            className="-my-3 py-3 text-sm font-semibold text-brand-red hover:text-brand-red-hover"
          >
            שכחתי סיסמה
          </Link>
        }
      />

      <Checkbox
        label="זכור אותי במכשיר הזה"
        checked={remember}
        onChange={(event) => setRemember(event.target.checked)}
      />

      {error && <Alert variant="danger">{error}</Alert>}

      <Button type="submit" size="lg" disabled={isLoading} className="w-full">
        {isLoading ? (
          <>
            <Spinner />
            מתחבר…
          </>
        ) : (
          'כניסה'
        )}
      </Button>

      {isDemoMode && <GuestLogin onGuestLogin={onGuestLogin} disabled={isLoading} />}
    </form>
  )
}
