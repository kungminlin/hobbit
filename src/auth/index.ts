import { useState } from "react"
import type { Session } from "@supabase/supabase-js"
import { useCallback, useEffect } from "react"
import { supabase } from "@/lib"
import { profileSchema, type Profile } from "@/domain/profile"

export function useAuth() {
  const [session, setSession] = useState<Session | null>(null)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [loading, setLoading] = useState(true)

  // 1. Only track auth session here (never run DB queries inside onAuthStateChange!)
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session)
      if (!session) setLoading(false)
    })

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session)
      if (!session) {
        setProfile(null)
        setLoading(false)
      }
    })

    return () => subscription.unsubscribe()
  }, [])

  // 2. Fetch profile in its own separate effect whenever user ID changes
  const fetchProfile = useCallback(async (userId: string) => {
    const { data, error } = await supabase
      .from("profiles")
      .select("id, display_name, bio, username, avatar_url")
      .eq("id", userId)
      .maybeSingle()

    if (error) console.error("Profile fetch error:", error)
    setProfile(data ? profileSchema.parse(data) : null)
    setLoading(false)
  }, [])

  useEffect(() => {
    if (session?.user?.id) {
      fetchProfile(session.user.id)
    }
  }, [session?.user?.id, fetchProfile])

  return {
    session,
    user: session?.user ?? null,
    profile,
    loading,
    refreshProfile: () =>
      session?.user?.id ? fetchProfile(session.user.id) : Promise.resolve(),
    signOut: () => supabase.auth.signOut(),
  }
}