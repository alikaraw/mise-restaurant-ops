import { setRememberMe, supabase } from './supabase'

export type Role = 'owner' | 'warehouse'

export type Profile = {
  id: string
  username: string
  full_name: string
  role: Role
}

export type SignInResult =
  | { ok: true; profile: Profile }
  | { ok: false; reason: 'invalid' | 'unknown' }

/** Where each role lands after login. */
export function homePathFor(role: Role) {
  return role === 'warehouse' ? '/requests' : '/'
}

/** Reads the signed-in user's own profile (RLS only allows their own row). */
export async function getProfile(userId: string): Promise<Profile | null> {
  const { data, error } = await supabase
    .from('profiles')
    .select('id, username, full_name, role')
    .eq('id', userId)
    .eq('is_active', true)
    .maybeSingle()

  if (error) return null
  return data as Profile | null
}

/**
 * Login with username + password:
 * 1. ask the database for the email that belongs to the username
 * 2. sign in to Supabase with that email + password
 * 3. read the profile to get the role
 */
export async function signInWithUsername(
  username: string,
  password: string,
  remember: boolean,
): Promise<SignInResult> {
  // Must be set before signing in, so the session is saved in the right place.
  setRememberMe(remember)

  const { data: email, error: lookupError } = await supabase.rpc('get_login_email', {
    p_username: username,
  })
  if (lookupError) return { ok: false, reason: 'unknown' }
  // Unknown or inactive username: same answer as a wrong password, so we don't reveal which one was wrong.
  if (!email) return { ok: false, reason: 'invalid' }

  const { data, error: signInError } = await supabase.auth.signInWithPassword({ email, password })
  if (signInError) {
    return { ok: false, reason: signInError.code === 'invalid_credentials' ? 'invalid' : 'unknown' }
  }

  const profile = await getProfile(data.user.id)
  if (!profile) {
    await supabase.auth.signOut()
    return { ok: false, reason: 'invalid' }
  }

  return { ok: true, profile }
}

export async function signOut() {
  await supabase.auth.signOut()
}
