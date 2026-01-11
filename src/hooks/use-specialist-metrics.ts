import { useQuery } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import type { CalendarDate } from '@internationalized/date'

// Tipo para RangeValue (não exportado pelo @internationalized/date)
type RangeValue<T> = {
  start: T
  end: T
} | null
import { getLocalTimeZone } from '@internationalized/date'

interface UseSpecialistMetricsParams {
  dateRange?: RangeValue<CalendarDate> | null
}

export function useSpecialistMetrics(params?: UseSpecialistMetricsParams) {
  return useQuery({
    queryKey: ['admin', 'specialist-metrics', params],
    queryFn: async () => {
      // Se não houver dateRange, usar mês atual como padrão
      let startDate: Date
      let endDate: Date | null = null

      if (params?.dateRange?.start && params?.dateRange?.end) {
        // Converter CalendarDate para Date
        startDate = params.dateRange.start.toDate(getLocalTimeZone())
        endDate = params.dateRange.end.toDate(getLocalTimeZone())
        // Ajustar para incluir o dia inteiro (fim do dia)
        endDate.setHours(23, 59, 59, 999)
      } else {
        // Padrão: mês atual
        const now = new Date()
        startDate = new Date(now.getFullYear(), now.getMonth(), 1)
        endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999)
      }

      // Buscar todos os especialistas
      const { data: specialists, error: specialistsError } = await supabase
        .from('users')
        .select('id, name, email')
        .eq('role', 'specialist')
        .neq('status', 'suspended')

      if (specialistsError) throw specialistsError

      // Para cada especialista, calcular métricas
      const metrics = await Promise.all(
        ((specialists as any) || []).map(async (specialist: any) => {
          // Calls realizadas (completadas no período)
          // Buscar todas as calls completadas do especialista com avaliações e filtrar por período
          const { data: allCalls, error: callsError } = await supabase
            .from('calls')
            .select('id, status, scheduled_at, completed_at, evaluation')
            .eq('specialist_id', specialist.id)
            .eq('status', 'completed')

          if (callsError) throw callsError
          
          // Filtrar calls que foram completadas no período
          // Priorizar completed_at, usar scheduled_at como fallback
          const callsInPeriod = ((allCalls as any) || []).filter((call: any) => {
            const completionDate = call.completed_at 
              ? new Date(call.completed_at)
              : new Date(call.scheduled_at)
            const isAfterStart = completionDate >= startDate
            const isBeforeEnd = endDate ? completionDate <= endDate : true
            return isAfterStart && isBeforeEnd
          })

          // Taxa de comparecimento (calls agendadas no período)
          let scheduledQuery = supabase
            .from('calls')
            .select('status')
            .eq('specialist_id', specialist.id)
            .gte('scheduled_at', startDate.toISOString())
            .in('status', ['completed', 'no_show'])

          if (endDate) {
            scheduledQuery = scheduledQuery.lte('scheduled_at', endDate.toISOString())
          }

          const { data: scheduledCalls, error: scheduledError } = await scheduledQuery

          if (scheduledError) throw scheduledError
          const totalScheduled = (scheduledCalls as any)?.length || 0
          const noShows = (scheduledCalls as any)?.filter((c: any) => c.status === 'no_show').length || 0
          const attendanceRate =
            totalScheduled > 0
              ? Math.round(((totalScheduled - noShows) / totalScheduled) * 100)
              : 0

          // Avaliação média
          // As avaliações estão diretamente no campo evaluation (JSONB) da tabela calls
          let avgRating = '0.0'
          
          if (callsInPeriod.length > 0) {
            // Filtrar apenas calls que têm avaliação
            const callsWithEvaluation = callsInPeriod.filter(
              (call: any) => call.evaluation && typeof call.evaluation === 'object' && 'rating' in call.evaluation
            )
            
            if (callsWithEvaluation.length > 0) {
              // Extrair ratings do campo evaluation
              const ratings = callsWithEvaluation
                .map((call: any) => {
                  const evaluation = call.evaluation as { rating: number }
                  return evaluation.rating
                })
                .filter((rating: number) => typeof rating === 'number' && rating >= 1 && rating <= 5)
              
              if (ratings.length > 0) {
                avgRating = (
                  ratings.reduce((sum: number, rating: number) => sum + rating, 0) / ratings.length
                ).toFixed(1)
              }
            }
          }

          // Clientes ativos
          const { data: subscriptions, error: subsError } = await supabase
            .from('subscriptions')
            .select('client_id')
            .eq('specialist_id', specialist.id)
            .eq('status', 'active')

          if (subsError) throw subsError
          const uniqueClients = new Set((subscriptions as any)?.map((s: any) => s.client_id) || [])

          return {
            specialistId: specialist.id,
            specialistName: specialist.name,
            specialistEmail: specialist.email,
            totalCalls: callsInPeriod.length,
            attendanceRate,
            avgRating,
            activeClients: uniqueClients.size,
          }
        })
      )

      return metrics.sort((a, b) => parseFloat(b.avgRating) - parseFloat(a.avgRating))
    },
  })
}
