import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '@/lib/supabase'
import type { User } from '@/types'
import type { User as SupabaseUser } from '@supabase/supabase-js'

export function useAuth() {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [updateTrigger, setUpdateTrigger] = useState(0)
  const navigate = useNavigate()

  useEffect(() => {
    // Get initial session
    supabase.auth.getSession().then(async ({ data: { session } }) => {
      if (session?.user) {
        await fetchUserData(session.user)
      } else {
        setUser(null)
      }
      setLoading(false)
    })

    // Listen for auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (_event, session) => {
      if (session?.user) {
        await fetchUserData(session.user)
      } else {
        setUser(null)
      }
      setLoading(false)
    })

    // Listen for manual update events
    const handleAvatarUpdate = () => {
      console.log('🔔 Evento avatar-updated recebido, forçando atualização...')
      setUpdateTrigger(prev => prev + 1)
    }

    window.addEventListener('avatar-updated', handleAvatarUpdate)

    return () => {
      subscription.unsubscribe()
      window.removeEventListener('avatar-updated', handleAvatarUpdate)
    }
  }, [])

  const fetchUserData = async (authUser: SupabaseUser) => {
    try {
      console.log('🔍 Buscando dados do usuário...')
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .eq('auth_id', authUser.id)
        .single()

      if (error) throw error

      console.log('✅ Dados recebidos:', data)
      // Forçar atualização criando novo objeto para quebrar referência
      setUser({ ...data })
    } catch (error) {
      console.error('Error fetching user data:', error)
      setUser(null)
    }
  }

  const refetchUser = async () => {
    try {
      console.log('🔄 refetchUser chamado...')
      const { data: { session } } = await supabase.auth.getSession()
      if (session?.user) {
        await fetchUserData(session.user)
        // Força um re-render adicional
        setUpdateTrigger(prev => prev + 1)
      }
    } catch (error) {
      console.error('Error refetching user:', error)
    }
  }

  const signOut = async () => {
    try {
      await supabase.auth.signOut()
      setUser(null)
      navigate('/login')
    } catch (error) {
      console.error('Error signing out:', error)
    }
  }

  return { user, loading, signOut, refetchUser }
}
