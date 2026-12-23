import { useState } from "react"
import type { Session } from "@supabase/supabase-js"
import { useEffect } from "react"
import { supabase } from "@/lib"
import { profileSchema, type Profile } from "@/domain/profile"
import { useQuery, useQueryClient } from "@tanstack/react-query"

export function useAuth() {
  const queryClient = useQueryClient()
  const [session, setSession] = useState<Session | null>(null)
  const queryKey = ["session", session?.user?.id]

  // 1. Only track auth session here (never run DB queries inside onAuthStateChange!)
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session)
    })

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session)
      if (!session) {
        queryClient.invalidateQueries({ queryKey })
      }
    })

    return () => subscription.unsubscribe()
  }, [])

  const { data: profile = null, isLoading: loading } = useQuery({
    queryKey,
    enabled: Boolean(session?.user?.id),
    queryFn: async (): Promise<Profile | null> => {
      const { data, error } = await supabase
        .from("profiles")
        .select("id, display_name, bio, username, avatar_url")
        .eq("id", session?.user?.id)
        .maybeSingle()

      if (error) throw error

      return data ? profileSchema.parse(data) : null
    }
  })

  return {
    session,
    user: session?.user ?? null,
    profile,
    loading,
    signOut: () => supabase.auth.signOut(),
  }
}