import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

interface RequestBody {
  code: string
  userId: string
}

serve(async (req) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const { code, userId } = await req.json() as RequestBody

    if (!code || !userId) {
      throw new Error('Missing required parameters: code or userId')
    }

    // Obter credenciais do Google das env vars
    const clientId = Deno.env.get('GOOGLE_CLIENT_ID')
    const clientSecret = Deno.env.get('GOOGLE_CLIENT_SECRET')
    const redirectUri = Deno.env.get('GOOGLE_REDIRECT_URI') || 'http://localhost:5173/oauth/callback'

    if (!clientId || !clientSecret) {
      throw new Error('Missing Google OAuth credentials')
    }

    console.log('🔑 [1/4] Trocando code por tokens...')

    // Trocar authorization code por tokens
    const tokenResponse = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: redirectUri,
        grant_type: 'authorization_code',
      }),
    })

    if (!tokenResponse.ok) {
      const error = await tokenResponse.text()
      console.error('❌ Erro ao trocar token:', error)
      throw new Error(`Failed to exchange token: ${error}`)
    }

    const tokens = await tokenResponse.json()
    console.log('✅ [2/4] Tokens recebidos')

    // Buscar calendar ID primário
    console.log('📅 [3/4] Buscando calendar ID...')
    const calendarResponse = await fetch(
      'https://www.googleapis.com/calendar/v3/users/me/calendarList/primary',
      {
        headers: {
          Authorization: `Bearer ${tokens.access_token}`,
        },
      }
    )

    if (!calendarResponse.ok) {
      const error = await calendarResponse.text()
      console.error('❌ Erro ao buscar calendar:', error)
      throw new Error(`Failed to fetch calendar: ${error}`)
    }

    const calendar = await calendarResponse.json()
    console.log('✅ Calendar ID:', calendar.id)

    // Salvar no banco
    console.log('💾 [4/4] Salvando no banco...')
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    const supabase = createClient(supabaseUrl, supabaseKey)

    const { error: updateError } = await supabase
      .from('users')
      .update({
        google_calendar_token: tokens.refresh_token,
        google_calendar_id: calendar.id,
      })
      .eq('id', userId)

    if (updateError) {
      console.error('❌ Erro ao salvar no banco:', updateError)
      throw updateError
    }

    console.log('✅ Google Calendar conectado com sucesso!')

    return new Response(
      JSON.stringify({
        success: true,
        message: 'Google Calendar conectado com sucesso',
        calendarId: calendar.id,
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      }
    )
  } catch (error) {
    console.error('💥 Erro na função:', error)
    return new Response(
      JSON.stringify({
        success: false,
        error: error.message,
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400,
      }
    )
  }
})
