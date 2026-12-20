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

/**
 * Reads the user's own profile (RLS only allows their own row).
 * Keeps "no profile" (null) apart from "the server failed" (failed: true).
 */
async function fetchProfile(userId: string): Promise<{ profile: Profile | null; failed: boolean }> {
  const { data, error } = await supabase
    .from('profiles')
    .select('id, username, full_name, role')
    .eq('id', userId)
    .eq('is_active', true)
    .maybeSingle()

  return { profile: (data as Profile | null) ?? null, failed: Boolean(error) }
}

/** The signed-in user's profile, or null if there is none or it couldn't be read. */
export async function getProfile(userId: string): Promise<Profile | null> {
  const { profile } = await fetchProfile(userId)
  return profile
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

  const { data: email, error: lookupError } = await supabase.rpc('get_login_email', {p_username: username,})

  if (lookupError) return { ok: false, reason: 'unknown' }

  // Unknown or inactive username: same answer as a wrong password, so we don't reveal which one was wrong.
  if (!email) return { ok: false, reason: 'invalid' }

  const { data, error: signInError } = await supabase.auth.signInWithPassword({ email, password })
  
  if (signInError) {
    return { ok: false, reason: signInError.code === 'invalid_credentials' ? 'invalid' : 'unknown' }
  }

  const { profile, failed } = await fetchProfile(data.user.id)
  
  if (!profile) {
    await supabase.auth.signOut()
    // Server error (e.g. missing permission) → 'unknown'. No active profile → same as a wrong password.
    return { ok: false, reason: failed ? 'unknown' : 'invalid' }
  }

  return { ok: true, profile }
}

export async function signOut() {
  await supabase.auth.signOut()
}
