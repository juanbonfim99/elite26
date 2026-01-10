import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

interface RequestBody {
  specialistId: string
  date: string // YYYY-MM-DD
}

async function getAccessToken(refreshToken: string): Promise<string> {
  const clientId = Deno.env.get('GOOGLE_CLIENT_ID')!
  const clientSecret = Deno.env.get('GOOGLE_CLIENT_SECRET')!

  const response = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: new URLSearchParams({
      client_id: clientId,
      client_secret: clientSecret,
      refresh_token: refreshToken,
      grant_type: 'refresh_token',
    }),
  })

  if (!response.ok) {
    throw new Error('Failed to refresh access token')
  }

  const data = await response.json()
  return data.access_token
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const { specialistId, date } = await req.json() as RequestBody

    if (!specialistId || !date) {
      throw new Error('Missing required parameters')
    }

    // Buscar tokens do especialista
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    const supabase = createClient(supabaseUrl, supabaseKey)

    const { data: specialist, error: fetchError } = await supabase
      .from('users')
      .select('google_calendar_token, google_calendar_id')
      .eq('id', specialistId)
      .single()

    if (fetchError || !specialist) {
      throw new Error('Specialist not found')
    }

    if (!specialist.google_calendar_token || !specialist.google_calendar_id) {
      // Se não tem calendar conectado, retornar array vazio
      return new Response(
        JSON.stringify({
          success: true,
          events: [],
        }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 200,
        }
      )
    }

    console.log('✅ [1/2] Specialist found')

    // Obter access token
    console.log('📅 [2/2] Fetching events...')
    const accessToken = await getAccessToken(specialist.google_calendar_token)

    // Calcular timeMin e timeMax (início e fim do dia)
    const timeMin = new Date(`${date}T00:00:00-03:00`).toISOString()
    const timeMax = new Date(`${date}T23:59:59-03:00`).toISOString()

    // Buscar eventos do dia
    const calendarResponse = await fetch(
      `https://www.googleapis.com/calendar/v3/calendars/${specialist.google_calendar_id}/events?` +
      new URLSearchParams({
        timeMin,
        timeMax,
        singleEvents: 'true',
        orderBy: 'startTime',
      }),
      {
        headers: {
          'Authorization': `Bearer ${accessToken}`,
        },
      }
    )

    if (!calendarResponse.ok) {
      const error = await calendarResponse.text()
      console.error('❌ Error fetching events:', error)
      throw new Error(`Failed to fetch calendar events: ${error}`)
    }

    const data = await calendarResponse.json()
    const events = data.items || []

    // Mapear eventos para formato simples
    const mappedEvents = events.map((event: any) => ({
      id: event.id,
      summary: event.summary,
      start: event.start.dateTime || event.start.date,
      end: event.end.dateTime || event.end.date,
    }))

    console.log(`✅ Found ${mappedEvents.length} events`)

    return new Response(
      JSON.stringify({
        success: true,
        events: mappedEvents,
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      }
    )
  } catch (error) {
    console.error('💥 Error:', error)
    return new Response(
      JSON.stringify({
        success: false,
        error: error.message,
        events: [],
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400,
      }
    )
  }
})
