// src/hooks/useAuth.ts
'use client'
import { useEffect, useCallback } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useAuthStore } from '@/store/auth.store'
import type { Profile } from '@/types'

export function useAuth() {
  const { profile, isLoading, setProfile, setLoading, clearAuth } = useAuthStore()
  const supabase = createClient()

  const fetchProfile = useCallback(async (userId: string) => {
    const { data } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single()
    if (data) {
      setProfile(data as Profile)
    } else {
      clearAuth()
    }
  }, [])

  useEffect(() => {
    let mounted = true

    const init = async () => {
      setLoading(true)
      const { data: { user } } = await supabase.auth.getUser()
      if (!mounted) return
      if (user) {
        await fetchProfile(user.id)
      } else {
        clearAuth()
      }
    }

    init()

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (!mounted) return
      if ((event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED') && session?.user) {
        await fetchProfile(session.user.id)
      } else if (event === 'SIGNED_OUT') {
        clearAuth()
      }
    })

    return () => {
      mounted = false
      subscription.unsubscribe()
    }
  }, [])

  const signOut = async () => {
    await supabase.auth.signOut()
    clearAuth()
    window.location.href = '/'
  }

  const isAdmin      = profile?.role === 'admin'
  const isBusiness   = profile?.role === 'comercio' || isAdmin
  const isAuthenticated = !!profile

  return {
    profile,
    isLoading,
    isAdmin,
    isBusiness,
    isAuthenticated,
    signOut,
  }
}
