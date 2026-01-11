import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

interface RequestBody {
  subscriptionId: string
  specialistId: string
  page: number // 1, 2 ou 3
}

// Helper: Adicionar dias a uma data
function addDays(date: Date, days: number): Date {
  const result = new Date(date)
  result.setDate(result.getDate() + days)
  return result
}

// Helper: Formatar data como YYYY-MM-DD
function formatDate(date: Date): string {
  return date.toISOString().split('T')[0]
}

// Helper: Get day of week (0=sunday, 1=monday, ...)
function getDayOfWeek(date: Date): string {
  const days = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday']
  return days[date.getDay()]
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const body = await req.json()
    console.log('📥 [availability-dates] Request body:', body)
    
    const { subscriptionId, specialistId, page = 1 } = body as RequestBody

    if (!subscriptionId || !specialistId) {
      console.error('❌ [availability-dates] Missing required parameters:', { subscriptionId, specialistId })
      throw new Error('Missing required parameters: subscriptionId and specialistId are required')
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    const supabase = createClient(supabaseUrl, supabaseKey)

    console.log('🔍 [1/5] Buscando subscription e produto...')

    // 1. Buscar subscription e produto (com regras de agendamento)
    const { data: subscription, error: subError } = await supabase
      .from('subscriptions')
      .select('*, product:product_id(id, name, type, days_between_calls)')
      .eq('id', subscriptionId)
      .single()

    if (subError) {
      console.error('❌ [availability-dates] Error fetching subscription:', subError)
      throw new Error(`Error fetching subscription: ${subError.message}`)
    }
    
    if (!subscription) {
      console.error('❌ [availability-dates] Subscription not found:', subscriptionId)
      throw new Error(`Subscription not found: ${subscriptionId}`)
    }

    const product = subscription.product as any
    
    if (!product) {
      console.error('❌ [availability-dates] Product not found for subscription:', subscriptionId)
      throw new Error('Product not found for this subscription')
    }
    
    const daysBetweenCalls = product.days_between_calls || 7

    console.log('✅ Produto:', product.name)
    console.log('✅ Dias entre calls:', daysBetweenCalls)

    // 2. Calcular data mínima (minDate) - LÓGICA SIMPLIFICADA
    let minDate = new Date()
    let reason = 'first_call'

    console.log('📅 [2/5] Verificando última call completada...')

    // Buscar última call COMPLETADA desta subscription
    const { data: lastCall } = await supabase
      .from('calls')
      .select('completed_at')
      .eq('subscription_id', subscriptionId)
      .eq('status', 'completed')
      .order('completed_at', { ascending: false })
      .limit(1)
      .maybeSingle()

    if (lastCall && lastCall.completed_at) {
      // JÁ FEZ CALL: última call + dias_entre_calls
      minDate = addDays(new Date(lastCall.completed_at), daysBetweenCalls)
      reason = `after_${daysBetweenCalls}_days`
      console.log('✅ Última call em:', lastCall.completed_at)
      console.log(`✅ Próxima call permitida a partir de: ${formatDate(minDate)} (${daysBetweenCalls} dias depois)`)
    } else {
      // PRIMEIRA CALL: disponível a partir de HOJE
      minDate = new Date()
      reason = 'first_call'
      console.log('✅ Primeira call - disponível a partir de HOJE')
    }

    // 3. Buscar specialist e availability
    console.log('👤 [3/5] Buscando availability do especialista...')

    const { data: specialist, error: specError } = await supabase
      .from('users')
      .select('call_interval_minutes')
      .eq('id', specialistId)
      .single()

    if (specError) {
      console.error('❌ [availability-dates] Error fetching specialist:', specError)
      throw new Error(`Error fetching specialist: ${specError.message}`)
    }
    
    if (!specialist) {
      console.error('❌ [availability-dates] Specialist not found:', specialistId)
      throw new Error(`Specialist not found: ${specialistId}`)
    }

    const { data: availability } = await supabase
      .from('specialist_availability')
      .select('*')
      .eq('specialist_id', specialistId)
      .eq('is_available', true)

    if (!availability || availability.length === 0) {
      console.log('⚠️ Especialista sem horários configurados')
      return new Response(
        JSON.stringify({
          success: true,
          dates: [],
          totalPages: 3,
          currentPage: page,
          minDate: formatDate(minDate),
          reason,
        }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 200,
        }
      )
    }

    // 4. Calcular range da página (7 dias por página)
    console.log(`📄 [4/5] Calculando página ${page} (7 dias)...`)
    const daysOffset = (page - 1) * 7
    const startDate = addDays(minDate, daysOffset)

    // 5. Loop por 7 dias e calcular slots disponíveis
    console.log('🔄 [5/5] Calculando disponibilidade...')
    const dates = []

    for (let i = 0; i < 7; i++) {
      const currentDate = addDays(startDate, i)
      const dateStr = formatDate(currentDate)
      const dayOfWeek = getDayOfWeek(currentDate)

      // Verificar se tem availability para este dia da semana
      const dayAvailability = availability.filter(a => a.day_of_week === dayOfWeek)

      if (dayAvailability.length === 0) continue

      // Gerar todos os slots possíveis para este dia
      let totalSlots = 0
      for (const block of dayAvailability) {
        const [startHour, startMin] = block.start_time.split(':').map(Number)
        const [endHour, endMin] = block.end_time.split(':').map(Number)
        
        const startMinutes = startHour * 60 + startMin
        const endMinutes = endHour * 60 + endMin
        const interval = specialist.call_interval_minutes || 90
        
        const slotsInBlock = Math.floor((endMinutes - startMinutes) / interval)
        totalSlots += slotsInBlock
      }

      // Buscar calls já agendadas neste dia
      const { data: existingCalls } = await supabase
        .from('calls')
        .select('scheduled_at')
        .eq('specialist_id', specialistId)
        .gte('scheduled_at', `${dateStr}T00:00:00`)
        .lte('scheduled_at', `${dateStr}T23:59:59`)
        .in('status', ['scheduled', 'confirmed'])

      const occupiedSlots = existingCalls?.length || 0
      const availableSlots = Math.max(0, totalSlots - occupiedSlots)

      if (availableSlots > 0) {
        dates.push({
          date: dateStr,
          slotsCount: availableSlots,
        })
      }
    }

    console.log(`✅ ${dates.length} dias disponíveis encontrados`)

    return new Response(
      JSON.stringify({
        success: true,
        dates,
        totalPages: 3,
        currentPage: page,
        minDate: formatDate(minDate),
        reason,
        productRules: {
          name: product.name,
          daysBetweenCalls,
        },
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      }
    )
  } catch (error: any) {
    console.error('💥 [availability-dates] Error:', error)
    const errorMessage = error?.message || 'Unknown error occurred'
    console.error('💥 [availability-dates] Error message:', errorMessage)
    return new Response(
      JSON.stringify({
        success: false,
        error: errorMessage,
        dates: [],
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400,
      }
    )
  }
})
