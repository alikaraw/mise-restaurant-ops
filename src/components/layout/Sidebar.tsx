import { LogOut, SlidersHorizontal, X } from 'lucide-react'
import { NavLink } from 'react-router-dom'
import { useAuth } from '../../features/auth/AuthProvider'
import { canAccess, roleLabels } from '../../lib/access'
import { signOut } from '../../lib/auth'
import Logo from '../ui/Logo'
import UserAvatar from '../ui/UserAvatar'
import { navGroups } from './navItems'

type SidebarProps = {
  /** Only in the mobile drawer: shows the X button, and is also called after picking a link. */
  onClose?: () => void
}

const focusRing = 'focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-green'

function linkClasses(isActive: boolean) {
  return isActive ? 'bg-danger-bg font-bold text-brand-red' : 'font-semibold text-ink hover:bg-cream'
}

export default function Sidebar({ onClose }: SidebarProps) {
  const { profile } = useAuth()
  if (!profile) return null // ProtectedRoute makes sure this doesn't happen

  // Keep only the items this role may open, then drop groups that ended up empty.
  const groups = navGroups
    .map((group) => ({ ...group, items: group.items.filter((item) => canAccess(profile.role, item.area)) }))
    .filter((group) => group.items.length > 0)

  const showSettings = canAccess(profile.role, 'settings')
  const displayName = profile.full_name || profile.username

  return (
    <nav aria-label="ניווט ראשי" className="flex h-full flex-col">
      {/* Header: close button (drawer only) + logo */}
      <div className="flex items-center justify-between gap-2 px-4 pt-3 pb-1">
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="סגירת התפריט"
            className={`flex size-11 items-center justify-center rounded-lg bg-cream ${focusRing}`}
          >
            <X size={22} strokeWidth={1.8} aria-hidden />
          </button>
        )}
        <Logo className="w-32" />
      </div>

      {/* Nav list: scrolls on its own if the screen is short */}
      <div className="min-h-0 flex-1 overflow-y-auto px-3 pt-1 pb-2">
        {groups.map((group, index) => (
          <div key={group.label ?? index}>
            {group.label && <p className="mx-3 mt-2.5 mb-0.5 text-[13px] font-bold text-muted">{group.label}</p>}
            <ul>
              {group.items.map(({ label, to, icon: Icon }) => (
                <li key={to}>
                  <NavLink
                    to={to}
                    end={to === '/'} // otherwise "/" would count as active on every page
                    onClick={onClose}
                    className={({ isActive }) =>
                      `flex min-h-10 w-full items-center gap-3 rounded-lg px-3 text-[15px] ${linkClasses(isActive)} ${focusRing}`
                    }
                  >
                    <Icon size={20} strokeWidth={1.8} aria-hidden />
                    {label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      {/* Bottom block: settings + sign out, then who is signed in */}
      <div className="flex flex-col gap-2 border-t border-divider px-3 pt-2.5 pb-3">
        <div className="grid grid-cols-2 gap-1.5">
          {showSettings && (
            <NavLink
              to="/settings"
              onClick={onClose}
              className={({ isActive }) =>
                `flex min-h-11 items-center justify-center gap-2 rounded-lg border border-divider text-[15px] ${linkClasses(isActive)} ${focusRing}`
              }
            >
              <SlidersHorizontal size={20} strokeWidth={1.8} aria-hidden />
              הגדרות
            </NavLink>
          )}
          <button
            type="button"
            onClick={signOut} // ProtectedRoute then sends us to /login
            className={`flex min-h-11 items-center justify-center gap-2 rounded-lg border border-divider text-[15px] font-semibold text-brand-red hover:bg-cream ${showSettings ? '' : 'col-span-2'} ${focusRing}`}
          >
            <LogOut size={20} strokeWidth={1.8} aria-hidden />
            התנתקות
          </button>
        </div>

        <div className="flex items-center gap-2.5 rounded-xl bg-cream px-3 py-2">
          <UserAvatar name={displayName} />
          <div className="min-w-0">
            <p className="truncate text-[15px] font-bold">{displayName}</p>
            <p className="text-[13px] text-muted">{roleLabels[profile.role]}</p>
          </div>
        </div>
      </div>
    </nav>
  )
}
