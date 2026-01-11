import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '@/lib/supabase'
import type { User } from '@/types'
import type { User as SupabaseUser } from '@supabase/supabase-js'

export function useAuth() {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  // const [updateTrigger, setUpdateTrigger] = useState(0) // ON HOLD - não usado atualmente
  const navigate = useNavigate()

  useEffect(() => {
    let isMounted = true
    let timeoutId: NodeJS.Timeout | null = null
    let safetyTimeoutId: NodeJS.Timeout | null = null

    // Fallback de segurança: força loading = false após 15 segundos
    safetyTimeoutId = setTimeout(() => {
      if (isMounted) {
        console.warn('⚠️ Timeout de segurança: forçando loading = false após 15s')
        setLoading(false)
      }
    }, 15000)

    // Get initial session with timeout
    const initSession = async () => {
      try {
        const { data: { session }, error } = await Promise.race([
          supabase.auth.getSession(),
          new Promise<{ data: { session: null }, error: Error }>((_, reject) => {
            timeoutId = setTimeout(() => {
              reject(new Error('Timeout ao buscar sessão'))
            }, 10000) // 10 segundos de timeout
          })
        ]) as any

        if (timeoutId) {
          clearTimeout(timeoutId)
          timeoutId = null
        }

        if (error) {
          console.error('Erro ao buscar sessão:', error)
          if (isMounted) {
            setUser(null)
            setLoading(false)
          }
          return
        }

        if (session?.user) {
          await fetchUserData(session.user)
        } else {
          if (isMounted) {
            setUser(null)
          }
        }
      } catch (error) {
        console.error('Erro ao inicializar sessão:', error)
        if (isMounted) {
          setUser(null)
        }
      } finally {
        if (isMounted) {
          setLoading(false)
          if (safetyTimeoutId) {
            clearTimeout(safetyTimeoutId)
            safetyTimeoutId = null
          }
        }
      }
    }

    initSession()

    // Listen for auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (_event, session) => {
      if (!isMounted) return

      try {
        if (session?.user) {
          await fetchUserData(session.user)
        } else {
          setUser(null)
        }
      } catch (error) {
        console.error('Erro ao processar mudança de autenticação:', error)
        setUser(null)
      } finally {
        if (isMounted) {
          setLoading(false)
          if (safetyTimeoutId) {
            clearTimeout(safetyTimeoutId)
            safetyTimeoutId = null
          }
        }
      }
    })

    // Listen for manual update events
    const handleAvatarUpdate = () => {
      console.log('🔔 Evento avatar-updated recebido, forçando atualização...')
      // setUpdateTrigger(prev => prev + 1) // ON HOLD
    }

    window.addEventListener('avatar-updated', handleAvatarUpdate)

    return () => {
      isMounted = false
      if (timeoutId) {
        clearTimeout(timeoutId)
      }
      if (safetyTimeoutId) {
        clearTimeout(safetyTimeoutId)
      }
      subscription.unsubscribe()
      window.removeEventListener('avatar-updated', handleAvatarUpdate)
    }
  }, [])

  const fetchUserData = async (authUser: SupabaseUser) => {
    const startTime = Date.now()
    try {
      console.log('🔍 Buscando dados do usuário...', { authId: authUser.id, email: authUser.email })
      
      // Adicionar timeout para a query
      const queryPromise = supabase
        .from('users')
        .select('*')
        .eq('auth_id', authUser.id)
        .single()

      const timeoutPromise = new Promise<never>((_, reject) => {
        setTimeout(() => {
          reject(new Error('Timeout: A busca de dados do usuário demorou mais de 8 segundos'))
        }, 8000) // 8 segundos de timeout
      })

      const result = await Promise.race([queryPromise, timeoutPromise])
      const duration = Date.now() - startTime
      
      const { data, error } = result

      if (error) {
        console.error('❌ Erro ao buscar dados do usuário:', {
          code: error.code,
          message: error.message,
          details: error.details,
          hint: error.hint,
          duration: `${duration}ms`
        })
        setUser(null)
        return
      }

      if (!data) {
        console.warn('⚠️ Nenhum dado retornado para o usuário', { duration: `${duration}ms` })
        setUser(null)
        return
      }

      const userData = data as any
      console.log('✅ Dados recebidos:', { 
        userId: userData.id, 
        name: userData.name, 
        role: userData.role,
        duration: `${duration}ms`
      })
      // Forçar atualização criando novo objeto para quebrar referência
      setUser({ ...userData } as User)
    } catch (error: any) {
      const duration = Date.now() - startTime
      console.error('❌ Exceção ao buscar dados do usuário:', {
        message: error?.message || 'Erro desconhecido',
        name: error?.name,
        duration: `${duration}ms`
      })
      setUser(null)
      // Não propagar o erro para não quebrar o fluxo de autenticação
    }
  }

  const refetchUser = async () => {
    try {
      console.log('🔄 refetchUser chamado...')
      const { data: { session } } = await supabase.auth.getSession()
      if (session?.user) {
        await fetchUserData(session.user)
        // Força um re-render adicional
        // setUpdateTrigger(prev => prev + 1) // ON HOLD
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
