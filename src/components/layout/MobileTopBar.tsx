import { Menu } from 'lucide-react'
import { useAuth } from '../../features/auth/AuthProvider'
import Logo from '../ui/Logo'
import UserAvatar from '../ui/UserAvatar'

type MobileTopBarProps = {
  isMenuOpen: boolean
  onMenuClick: () => void
}

/** Top bar on small screens (below lg). The menu button opens the sidebar as a drawer. */
export default function MobileTopBar({ isMenuOpen, onMenuClick }: MobileTopBarProps) {
  const { profile } = useAuth()

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-divider bg-surface px-3 lg:hidden">
      <button
        type="button"
        onClick={onMenuClick}
        aria-label="פתיחת התפריט"
        aria-expanded={isMenuOpen}
        className="flex size-11 items-center justify-center rounded-lg hover:bg-cream focus-visible:outline-2 focus-visible:outline-brand-green"
      >
        <Menu size={22} strokeWidth={1.8} aria-hidden />
      </button>

      <Logo className="w-24" />

      {/* Same 44px width as the menu button, so the logo sits exactly in the middle */}
      <div className="flex size-11 items-center justify-center">
        {profile && <UserAvatar name={profile.full_name || profile.username} />}
      </div>
    </header>
  )
}
