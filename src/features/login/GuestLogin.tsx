import Button from '../../components/ui/Button'

type GuestLoginProps = {
  onGuestLogin: () => void
  disabled?: boolean
}

export default function GuestLogin({ onGuestLogin, disabled = false }: GuestLoginProps) {
  return (
    <>
      <div className="flex items-center gap-3 text-sm text-muted">
        <span className="h-px flex-1 bg-divider" />
        או
        <span className="h-px flex-1 bg-divider" />
      </div>

      <div className="flex flex-col gap-2">
        <Button variant="outline" size="md" onClick={onGuestLogin} disabled={disabled} className="w-full text-[17px]">
          כניסה כאורח (מצב דמו)
        </Button>
        <p className="text-center text-sm text-muted">צפייה במערכת עם נתונים לדוגמה, בלי גישה לנתונים אמיתיים.</p>
      </div>
    </>
  )
}
