import { useQuery } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import type { CalendarDate } from '@internationalized/date'

// Tipo para RangeValue (não exportado pelo @internationalized/date)
type RangeValue<T> = {
  start: T
  end: T
} | null
import { getLocalTimeZone } from '@internationalized/date'

interface UseSpecialistDetailedMetricsParams {
  specialistId: string
  dateRange?: RangeValue<CalendarDate> | null
}

export function useSpecialistDetailedMetrics(params: UseSpecialistDetailedMetricsParams) {
  return useQuery({
    queryKey: ['admin', 'specialist-detailed-metrics', params],
    queryFn: async () => {
      // Validar specialistId
      if (!params.specialistId || params.specialistId.trim() === '') {
        throw new Error('specialistId é obrigatório')
      }

      // Converter dateRange para Date
      let startDate: Date
      let endDate: Date | null = null

      if (params.dateRange?.start && params.dateRange?.end) {
        startDate = params.dateRange.start.toDate(getLocalTimeZone())
        endDate = params.dateRange.end.toDate(getLocalTimeZone())
        endDate.setHours(23, 59, 59, 999)
      } else {
        // Padrão: mês atual
        const now = new Date()
        startDate = new Date(now.getFullYear(), now.getMonth(), 1)
        endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999)
      }

      if (!endDate) {
        endDate = new Date()
      }

      // Buscar dados do especialista
      const { data: specialist, error: specialistError } = await supabase
        .from('users')
        .select('id, name, email, avatar_url')
        .eq('id', params.specialistId)
        .eq('role', 'specialist')
        .single()

      if (specialistError) throw specialistError
      if (!specialist) throw new Error('Especialista não encontrado')

      // Calls completadas no período com informações do cliente
      const { data: completedCalls, error: callsError } = await supabase
        .from('calls')
        .select(`
          id,
          scheduled_at,
          completed_at,
          evaluation,
          status,
          subscription:subscription_id(
            client:client_id(
              id,
              name,
              email,
              avatar_url
            )
          )
        `)
        .eq('specialist_id', params.specialistId)
        .eq('status', 'completed')
        .gte('completed_at', startDate.toISOString())
        .lte('completed_at', endDate!.toISOString())
        .order('completed_at', { ascending: true })

      if (callsError) throw callsError

      // Calls agendadas no período (para taxa de comparecimento)
      const { data: scheduledCalls, error: scheduledError } = await supabase
        .from('calls')
        .select('id, scheduled_at, status')
        .eq('specialist_id', params.specialistId)
        .gte('scheduled_at', startDate.toISOString())
        .lte('scheduled_at', endDate.toISOString())
        .in('status', ['completed', 'no_show'])

      if (scheduledError) throw scheduledError

      // Avaliações
      const callsWithEvaluation = ((completedCalls as any) || []).filter(
        (call: any) => call.evaluation && typeof call.evaluation === 'object'
      )

      const ratings = callsWithEvaluation
        .map((call: any) => {
          const evaluation = call.evaluation as { rating: number; comment: string | null; evaluated_at: string }
          return evaluation.rating
        })
        .filter((rating: number) => typeof rating === 'number' && rating >= 1 && rating <= 5)

      const avgRating =
        ratings.length > 0
          ? (ratings.reduce((sum: number, rating: number) => sum + rating, 0) / ratings.length).toFixed(1)
          : '0.0'

      // Taxa de comparecimento
      const totalScheduled = (scheduledCalls as any)?.length || 0
      const noShows = (scheduledCalls as any)?.filter((c: any) => c.status === 'no_show').length || 0
      const attendanceRate =
        totalScheduled > 0
          ? Math.round(((totalScheduled - noShows) / totalScheduled) * 100)
          : 0

      // Clientes ativos
      const { data: subscriptions, error: subsError } = await supabase
        .from('subscriptions')
        .select('client_id')
        .eq('specialist_id', params.specialistId)
        .eq('status', 'active')

      if (subsError) throw subsError
      const uniqueClients = new Set((subscriptions as any)?.map((s: any) => s.client_id) || [])

      // Calls por dia (para gráfico)
      const callsPerDay: Record<string, number> = {}
      ;((completedCalls as any) || []).forEach((call: any) => {
        const date = new Date(call.completed_at || call.scheduled_at).toISOString().split('T')[0]
        callsPerDay[date] = (callsPerDay[date] || 0) + 1
      })

      // Distribuição de avaliações (para gráfico)
      const ratingDistribution = [0, 0, 0, 0, 0] // [1, 2, 3, 4, 5]
      ratings.forEach((rating: number) => {
        if (rating >= 1 && rating <= 5) {
          ratingDistribution[rating - 1]++
        }
      })

      // Todas as avaliações com detalhes
      const evaluations = callsWithEvaluation.map((call: any) => {
        const evaluation = call.evaluation as { rating: number; comment: string | null; evaluated_at: string }
        
        // Acessar subscription e client - pode vir como objeto aninhado
        const subscription = call.subscription as any
        const client = subscription?.client as any
        
        // Garantir que temos os dados do cliente
        const clientData = client
          ? {
              id: client.id || null,
              name: client.name || 'Cliente sem nome',
              email: client.email || '',
              avatarUrl: client.avatar_url || null,
            }
          : {
              id: null,
              name: 'Cliente não encontrado',
              email: '',
              avatarUrl: null,
            }
        
        return {
          callId: call.id,
          rating: evaluation.rating,
          comment: evaluation.comment,
          evaluatedAt: evaluation.evaluated_at,
          scheduledAt: call.scheduled_at,
          completedAt: call.completed_at || call.scheduled_at,
          client: clientData,
        }
      })

      return {
        specialist,
        totalCalls: completedCalls?.length || 0,
        attendanceRate,
        avgRating: parseFloat(avgRating),
        activeClients: uniqueClients.size,
        callsPerDay,
        ratingDistribution,
        evaluations,
        totalEvaluations: evaluations.length,
      }
    },
    enabled: !!params.specialistId && params.specialistId.trim() !== '',
  })
}
