import { Navigate, Outlet } from 'react-router-dom'
import Spinner from '../../components/ui/Spinner'
import { homePathFor, type Role } from '../../lib/auth'
import { useAuth } from './AuthProvider'

type ProtectedRouteProps = {
  /** Which roles may open these pages. Leave out to allow every signed-in user. */
  roles?: Role[]
}

/**
 * Guards a group of routes in App.tsx:
 *   <Route element={<ProtectedRoute roles={['owner']} />}> ...pages... </Route>
 * The pages inside are shown in place of <Outlet />.
 */
export default function ProtectedRoute({ roles }: ProtectedRouteProps) {
  const { session, profile, isLoading } = useAuth()

  // Still checking who is signed in: wait, don't redirect yet.
  if (isLoading) {
    return (
      <div role="status" className="flex min-h-dvh items-center justify-center gap-3 bg-cream text-muted">
        <Spinner />
        טוען…
      </div>
    )
  }

  // Not signed in, or signed in without an active profile.
  if (!session || !profile) {
    return <Navigate to="/login" replace />
  }

  // Signed in, but this page isn't for this role: send them to their own home page.
  if (roles && !roles.includes(profile.role)) {
    return <Navigate to={homePathFor(profile.role)} replace />
  }

  return <Outlet />
}
