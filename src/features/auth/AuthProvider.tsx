import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import type { Session } from '@supabase/supabase-js'
import { getProfile, type Profile } from '../../lib/auth'
import { supabase } from '../../lib/supabase'

type AuthState = {
  /** The login "ticket", or null when nobody is signed in. */
  session: Session | null
  /** The signed-in user's row from `profiles` (name + role), or null. */
  profile: Profile | null
  /** True while we still don't know who is signed in. Don't redirect yet! */
  isLoading: boolean
}

const AuthContext = createContext<AuthState | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null)
  const [isSessionKnown, setIsSessionKnown] = useState(false)
  const [profile, setProfile] = useState<Profile | null>(null)
  // Which user the profile above belongs to, so an old profile is never shown for a new user.
  const [profileUserId, setProfileUserId] = useState<string | null>(null)

  // 1. Listen to Supabase. It fires once right away (with the saved session, if any),
  //    then again on every sign-in, sign-out and token refresh.
  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession)
      setIsSessionKnown(true)
    })
    return () => data.subscription.unsubscribe()
  }, [])

  // 2. Whenever the signed-in user changes, load their profile.
  const userId = session?.user.id ?? null
  useEffect(() => {
    if (!userId) return

    let isCancelled = false
    getProfile(userId).then((loadedProfile) => {
      if (isCancelled) return
      setProfile(loadedProfile)
      setProfileUserId(userId)
    })
    // If the user changes before the answer arrives, ignore the old answer.
    return () => {
      isCancelled = true
    }
  }, [userId])

  const isProfileReady = userId !== null && profileUserId === userId

  const value: AuthState = {
    session,
    profile: isProfileReady ? profile : null,
    isLoading: !isSessionKnown || (userId !== null && !isProfileReady),
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

/** Read who is signed in, from any component inside <AuthProvider>. */
// eslint-disable-next-line react-refresh/only-export-components -- the hook belongs next to its provider
export function useAuth() {
  const auth = useContext(AuthContext)
  if (!auth) throw new Error('useAuth must be used inside <AuthProvider>')
  return auth
}
