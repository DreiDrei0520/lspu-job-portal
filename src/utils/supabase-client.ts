import { createClient } from '@supabase/supabase-js'
import { projectId, publicAnonKey } from './supabase/info.tsx'

// Supabase-backed auth + data access (works from any host, including Vercel).
// To use a different backend instead, set VITE_API_BASE in the environment.
export const supabase = createClient(
  `https://${projectId}.supabase.co`,
  publicAnonKey
)

export const API_BASE =
  import.meta.env.VITE_API_BASE ??
  `https://${projectId}.supabase.co/functions/v1/make-server-cc72773f`

export const getAccessToken = async () => {
  const { data: { session } } = await supabase.auth.getSession()
  return session?.access_token || null
}

export const getCurrentUser = async () => {
  const { data: { session } } = await supabase.auth.getSession()
  return session?.user || null
}
