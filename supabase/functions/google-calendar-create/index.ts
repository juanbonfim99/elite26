import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

interface RequestBody {
  specialistId: string
  specialistName: string // NOVO: Nome do especialista
  scheduledAt: string // ISO date string
  clientEmail: string
  clientName: string
  topic?: string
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
    const { specialistId, specialistName, scheduledAt, clientEmail, clientName, topic } = await req.json() as RequestBody

    if (!specialistId || !specialistName || !scheduledAt || !clientEmail || !clientName) {
      throw new Error('Missing required parameters')
    }

    // Buscar tokens do especialista
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    const supabase = createClient(supabaseUrl, supabaseKey)

    const { data: specialist, error: fetchError } = await supabase
      .from('users')
      .select('google_calendar_token, google_calendar_id, name')
      .eq('id', specialistId)
      .single()

    if (fetchError || !specialist) {
      throw new Error('Specialist not found')
    }

    if (!specialist.google_calendar_token || !specialist.google_calendar_id) {
      throw new Error('Google Calendar not connected')
    }

    console.log('✅ [1/3] Specialist found:', specialist.name)

    // Obter access token
    console.log('🔑 [2/3] Getting access token...')
    const accessToken = await getAccessToken(specialist.google_calendar_token)

    // Calcular horários (call de 1h - 60 minutos)
    const startDate = new Date(scheduledAt)
    const endDate = new Date(startDate.getTime() + 60 * 60 * 1000) // +1h

    // Criar evento no Google Calendar
    console.log('📅 [3/3] Creating calendar event...')
    const event = {
      summary: `Consultoria Adapta: ${specialistName} + ${clientName}`,
      description: topic || 'Consultoria agendada via Meet Elite',
      start: {
        dateTime: startDate.toISOString(),
        timeZone: 'America/Sao_Paulo',
      },
      end: {
        dateTime: endDate.toISOString(),
        timeZone: 'America/Sao_Paulo',
      },
      attendees: [
        { email: clientEmail },
      ],
      conferenceData: {
        createRequest: {
          requestId: `meet-${Date.now()}-${Math.random().toString(36).substring(7)}`,
          conferenceSolutionKey: {
            type: 'hangoutsMeet'
          }
        }
      },
      reminders: {
        useDefault: false,
        overrides: [
          { method: 'email', minutes: 24 * 60 }, // 1 dia antes
          { method: 'popup', minutes: 30 }, // 30 min antes
        ],
      },
    }

    const calendarResponse = await fetch(
      `https://www.googleapis.com/calendar/v3/calendars/${specialist.google_calendar_id}/events?conferenceDataVersion=1`,
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(event),
      }
    )

    if (!calendarResponse.ok) {
      const error = await calendarResponse.text()
      console.error('❌ Error creating event:', error)
      throw new Error(`Failed to create calendar event: ${error}`)
    }

    const createdEvent = await calendarResponse.json()
    console.log('✅ Event created:', createdEvent.id)
    
    // Extrair hangoutLink (Meet link)
    const hangoutLink = createdEvent.hangoutLink || null
    if (hangoutLink) {
      console.log('🎥 Meet link generated:', hangoutLink)
    }

    return new Response(
      JSON.stringify({
        success: true,
        eventId: createdEvent.id,
        htmlLink: createdEvent.htmlLink,
        hangoutLink: hangoutLink,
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
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400,
      }
    )
  }
})
