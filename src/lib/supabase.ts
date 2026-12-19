import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined
const supabaseKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined

if (!supabaseUrl || !supabaseKey) {
  throw new Error('Missing VITE_SUPABASE_URL or VITE_SUPABASE_PUBLISHABLE_KEY in .env.local')
}

// "Remember me": the login session is kept in localStorage (survives closing the browser)
// or in sessionStorage (cleared when the browser closes). The choice itself is saved here.
const REMEMBER_ME_KEY = 'mise:remember-me'

export function setRememberMe(remember: boolean) {
  localStorage.setItem(REMEMBER_ME_KEY, remember ? 'true' : 'false')
}

function sessionStore(): Storage {
  return localStorage.getItem(REMEMBER_ME_KEY) === 'false' ? sessionStorage : localStorage
}

const authStorage = {
  getItem: (key: string) => sessionStore().getItem(key),
  setItem: (key: string, value: string) => sessionStore().setItem(key, value),
  // On sign-out, clear both places so nothing is left behind.
  removeItem: (key: string) => {
    localStorage.removeItem(key)
    sessionStorage.removeItem(key)
  },
}

// The one Supabase client the whole app uses.
export const supabase = createClient(supabaseUrl, supabaseKey, {
  auth: { storage: authStorage },
})
