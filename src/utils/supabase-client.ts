/**
 * Auth client backed by the PHP backend (XAMPP), replacing Supabase.
 * Implements the subset of `supabase.auth` the app uses:
 * signInWithPassword, signOut, getSession, getUser, updateUser.
 * The session token + user are persisted in localStorage.
 */
// Configurable so the deployed frontend can point at the hosted PHP backend.
// Set VITE_API_BASE in Vercel env vars; defaults to the local XAMPP path.
export const API_BASE = import.meta.env.VITE_API_BASE ?? `/appjobsystem/api`

const TOKEN_KEY = 'lspu_access_token'
const USER_KEY = 'lspu_user'

function saveSession(token: string, user: any) {
  try {
    localStorage.setItem(TOKEN_KEY, token)
    localStorage.setItem(USER_KEY, JSON.stringify(user))
  } catch {}
}
function clearSession() {
  try {
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(USER_KEY)
  } catch {}
}
function cachedToken(): string | null {
  try { return localStorage.getItem(TOKEN_KEY) } catch { return null }
}
function cachedUser(): any | null {
  try { const v = localStorage.getItem(USER_KEY); return v ? JSON.parse(v) : null } catch { return null }
}

export const supabase = {
  auth: {
    signInWithPassword: async ({ email, password }: { email: string; password: string }) => {
      try {
        const res = await fetch(`${API_BASE}/auth/signin`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password }),
        })
        const data = await res.json()
        if (!res.ok) {
          return { data: { user: null, session: null }, error: { message: data.error || 'Invalid login credentials' } }
        }
        saveSession(data.access_token, data.user)
        const session = { access_token: data.access_token, user: data.user }
        return { data: { user: data.user, session }, error: null }
      } catch (e: any) {
        return { data: { user: null, session: null }, error: { message: e?.message || 'Network error' } }
      }
    },

    signOut: async () => {
      const token = cachedToken()
      try {
        await fetch(`${API_BASE}/auth/signout`, {
          method: 'POST',
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        })
      } catch {}
      clearSession()
      return { error: null }
    },

    getSession: async () => {
      const token = cachedToken()
      const user = cachedUser()
      if (token && user) {
        return { data: { session: { access_token: token, user } }, error: null }
      }
      return { data: { session: null }, error: null }
    },

    getUser: async (_token?: string) => {
      const user = await getCurrentUser()
      return { data: { user }, error: user ? null : { message: 'No user' } }
    },

    updateUser: async (attrs: any) => {
      const token = cachedToken()
      try {
        const res = await fetch(`${API_BASE}/auth/update-user`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
          body: JSON.stringify(attrs),
        })
        const data = await res.json()
        if (!res.ok) return { data: { user: null }, error: { message: data.error || 'Update failed' } }
        if (data.user) { try { localStorage.setItem(USER_KEY, JSON.stringify(data.user)) } catch {} }
        return { data: { user: data.user }, error: null }
      } catch (e: any) {
        return { data: { user: null }, error: { message: e?.message || 'Network error' } }
      }
    },
  },
}

export const getAccessToken = async (): Promise<string | null> => cachedToken()

export const getCurrentUser = async (): Promise<any | null> => {
  const token = cachedToken()
  if (!token) return null
  try {
    const res = await fetch(`${API_BASE}/auth/session`, { headers: { Authorization: `Bearer ${token}` } })
    const data = await res.json()
    if (data?.session?.user) {
      try { localStorage.setItem(USER_KEY, JSON.stringify(data.session.user)) } catch {}
      return data.session.user
    }
    clearSession()
    return null
  } catch {
    // Offline / network error: fall back to the cached user.
    return cachedUser()
  }
}
