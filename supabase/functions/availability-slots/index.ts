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

// CONSTANTE: Duração fixa de cada call
const CALL_DURATION_MINUTES = 60

// Helper: Get day of week
function getDayOfWeek(dateStr: string): string {
  const date = new Date(dateStr + 'T12:00:00')
  const days = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday']
  return days[date.getDay()]
}

// Helper: Gerar slots de tempo (a cada 30 minutos para flexibilidade)
function generateTimeSlots(startTime: string, endTime: string): string[] {
  const slots: string[] = []
  
  const [startHour, startMin] = startTime.split(':').map(Number)
  const [endHour, endMin] = endTime.split(':').map(Number)
  
  let currentMinutes = startHour * 60 + startMin
  const endMinutes = endHour * 60 + endMin
  
  // Gerar slots a cada 30 minutos
  const slotInterval = 30
  
  // Garantir que há tempo para uma call completa (60min)
  while (currentMinutes + CALL_DURATION_MINUTES <= endMinutes) {
    const hour = Math.floor(currentMinutes / 60)
    const min = currentMinutes % 60
    slots.push(`${String(hour).padStart(2, '0')}:${String(min).padStart(2, '0')}`)
    currentMinutes += slotInterval
  }
  
  return slots
}

// Helper: Verificar se slot está ocupado por uma call
// Regra: Call dura 60min + intervalo configurado
function isSlotOccupied(
  slot: string, 
  dateStr: string, 
  calls: any[], 
  callIntervalMinutes: number
): boolean {
  const slotDateTime = new Date(`${dateStr}T${slot}:00-03:00`)
  const slotEndTime = new Date(slotDateTime.getTime() + CALL_DURATION_MINUTES * 60 * 1000)
  
  for (const call of calls) {
    const callStart = new Date(call.scheduled_at)
    
    // Tempo bloqueado = 60min (call) + intervalo
    const totalBlockedMinutes = CALL_DURATION_MINUTES + (callIntervalMinutes - CALL_DURATION_MINUTES)
    const callBlockEnd = new Date(callStart.getTime() + totalBlockedMinutes * 60 * 1000)
    
    // Verificar se o slot proposto overlaps com call existente + intervalo
    if (slotDateTime < callBlockEnd && slotEndTime > callStart) {
      return true
    }
  }
  
  return false
}

// Helper: Verificar se slot está ocupado por evento do Google Calendar
// Regra: Evento bloqueia seu tempo + intervalo configurado
function isSlotOccupiedByEvent(
  slot: string, 
  dateStr: string, 
  events: any[], 
  callIntervalMinutes: number
): boolean {
  const slotDateTime = new Date(`${dateStr}T${slot}:00-03:00`)
  const slotEndTime = new Date(slotDateTime.getTime() + CALL_DURATION_MINUTES * 60 * 1000)
  
  for (const event of events) {
    const eventStart = new Date(event.start)
    const eventEnd = new Date(event.end)
    
    // Calcular intervalo após o evento
    const intervalAfterEvent = callIntervalMinutes - CALL_DURATION_MINUTES
    const eventBlockEnd = new Date(eventEnd.getTime() + intervalAfterEvent * 60 * 1000)
    
    // Verificar se o slot proposto overlaps com evento + intervalo
    if (slotDateTime < eventBlockEnd && slotEndTime > eventStart) {
      return true
    }
  }
  
  return false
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

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    const supabase = createClient(supabaseUrl, supabaseKey)

    console.log('🔍 [1/6] Buscando especialista...')

    // 1. Buscar specialist
    const { data: specialist, error: specError } = await supabase
      .from('users')
      .select('call_interval_minutes, google_calendar_token, google_calendar_id')
      .eq('id', specialistId)
      .single()

    if (specError || !specialist) {
      throw new Error('Specialist not found')
    }

    const intervalMinutes = specialist.call_interval_minutes || 90

    // 2. Determinar dia da semana
    const dayOfWeek = getDayOfWeek(date)
    console.log(`📅 [2/6] Data: ${date} (${dayOfWeek})`)

    // 3. Buscar availability para este dia
    console.log('⏰ [3/6] Buscando horários configurados...')
    const { data: availability, error: availError } = await supabase
      .from('specialist_availability')
      .select('*')
      .eq('specialist_id', specialistId)
      .eq('day_of_week', dayOfWeek)
      .eq('is_available', true)

    if (availError || !availability || availability.length === 0) {
      console.log('⚠️ Sem horários configurados para este dia')
      return new Response(
        JSON.stringify({
          success: true,
          allSlots: [],
          availableSlots: [],
          occupiedSlots: [],
        }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 200,
        }
      )
    }

    // 4. Gerar todos os slots possíveis
    console.log('🔢 [4/6] Gerando slots possíveis (a cada 30min)...')
    console.log(`ℹ️ Duração da call: ${CALL_DURATION_MINUTES}min + Intervalo: ${intervalMinutes - CALL_DURATION_MINUTES}min`)
    let allSlots: string[] = []
    
    for (const block of availability) {
      const blockSlots = generateTimeSlots(block.start_time, block.end_time)
      allSlots = [...allSlots, ...blockSlots]
    }
    
    // Remover duplicatas e ordenar
    allSlots = [...new Set(allSlots)].sort()
    console.log(`✅ ${allSlots.length} slots possíveis gerados (cada slot permite call de 60min)`)

    // 5. Buscar calls já agendadas
    console.log('📞 [5/6] Verificando calls agendadas...')
    const { data: existingCalls } = await supabase
      .from('calls')
      .select('scheduled_at')
      .eq('specialist_id', specialistId)
      .gte('scheduled_at', `${date}T00:00:00`)
      .lte('scheduled_at', `${date}T23:59:59`)
      .in('status', ['scheduled', 'confirmed'])

    // 6. Buscar eventos do Google Calendar (se conectado)
    let gcalEvents: any[] = []
    
    if (specialist.google_calendar_token && specialist.google_calendar_id) {
      try {
        console.log('📅 [6/6] Verificando Google Calendar...')
        const accessToken = await getAccessToken(specialist.google_calendar_token)
        
        const timeMin = new Date(`${date}T00:00:00-03:00`).toISOString()
        const timeMax = new Date(`${date}T23:59:59-03:00`).toISOString()
        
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
        
        if (calendarResponse.ok) {
          const data = await calendarResponse.json()
          gcalEvents = (data.items || []).map((event: any) => ({
            start: event.start.dateTime || event.start.date,
            end: event.end.dateTime || event.end.date,
          }))
          console.log(`✅ ${gcalEvents.length} eventos encontrados no Google Calendar`)
        } else {
          console.warn('⚠️ Erro ao buscar eventos do Google Calendar')
        }
      } catch (error) {
        console.warn('⚠️ Erro ao verificar Google Calendar:', error)
      }
    } else {
      console.log('ℹ️ [6/6] Google Calendar não conectado - pulando')
    }

    // 7. Filtrar slots ocupados
    console.log('🔍 Verificando ocupação (calls existentes + Google Calendar)...')
    const occupiedSlots: string[] = []
    
    for (const slot of allSlots) {
      const isOccupiedByCalls = isSlotOccupied(slot, date, existingCalls || [], intervalMinutes)
      const isOccupiedByGCal = isSlotOccupiedByEvent(slot, date, gcalEvents, intervalMinutes)
      
      if (isOccupiedByCalls || isOccupiedByGCal) {
        occupiedSlots.push(slot)
      }
    }

    // 8. Slots disponíveis = all - occupied
    const availableSlots = allSlots.filter(slot => !occupiedSlots.includes(slot))

    console.log(`✅ Resultado: ${availableSlots.length}/${allSlots.length} slots disponíveis`)
    console.log(`📊 Calls agendadas: ${existingCalls?.length || 0}, Eventos GCal: ${gcalEvents.length}`)

    return new Response(
      JSON.stringify({
        success: true,
        allSlots,
        availableSlots,
        occupiedSlots,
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
        allSlots: [],
        availableSlots: [],
        occupiedSlots: [],
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400,
      }
    )
  }
})
