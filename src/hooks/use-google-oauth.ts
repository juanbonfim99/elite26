import { useMutation } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'

interface ExchangeTokenParams {
  code: string
  userId: string
}

export function useGoogleOAuth() {
  const exchangeToken = useMutation({
    mutationFn: async ({ code, userId }: ExchangeTokenParams) => {
      const { data, error } = await supabase.functions.invoke('google-oauth-exchange', {
        body: { code, userId },
      })

      if (error) throw error
      if (!data.success) throw new Error(data.error || 'Failed to connect Google Calendar')

      return data
    },
  })

  const generateAuthUrl = (userId: string) => {
    const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID
    const redirectUri = import.meta.env.VITE_GOOGLE_REDIRECT_URI

    if (!clientId || !redirectUri) {
      throw new Error('Missing Google OAuth configuration')
    }

    const params = new URLSearchParams({
      client_id: clientId,
      redirect_uri: redirectUri,
      response_type: 'code',
      scope: 'https://www.googleapis.com/auth/calendar',
      access_type: 'offline',
      prompt: 'consent',
      state: userId, // Para identificar o usuário no callback
    })

    return `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`
  }

  const disconnectCalendar = useMutation({
    mutationFn: async (userId: string) => {
      const { error } = await supabase
        .from('users')
        // @ts-ignore - Supabase type inference issue
        .update({
          google_calendar_token: null,
          google_calendar_id: null,
        } as any)
        .eq('id', userId)

      if (error) throw error
    },
  })

  return {
    generateAuthUrl,
    exchangeToken,
    disconnectCalendar,
  }
}
