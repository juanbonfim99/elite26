import { useQuery } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import { startOfMonth, endOfMonth, subDays } from 'date-fns'

export function useAdminMetrics() {
  return useQuery({
    queryKey: ['admin', 'metrics'],
    queryFn: async () => {
      const now = new Date()
      const monthStart = startOfMonth(now)
      const monthEnd = endOfMonth(now)
      const thirtyDaysAgo = subDays(now, 30)

      // Total de calls realizadas este mês
      const { data: callsThisMonth, error: callsError } = await supabase
        .from('calls')
        .select('id, status, scheduled_at')
        .gte('scheduled_at', monthStart.toISOString())
        .lte('scheduled_at', monthEnd.toISOString())
        .eq('status', 'completed')

      if (callsError) throw callsError

      // Clientes ativos (com subscription ativa)
      const { data: activeClients, error: clientsError } = await supabase
        .from('subscriptions')
        .select('client_id')
        .eq('status', 'active')
        .gte('remaining_calls', 1)

      if (clientsError) throw clientsError
      const uniqueClients = new Set((activeClients as any[])?.map((s: any) => s.client_id) || [])
      const activeClientsCount = uniqueClients.size

      // CSAT médio (últimos 30 dias)
      // As avaliações estão no campo evaluation (JSONB) da tabela calls
      // Buscar calls com avaliação e filtrar por evaluated_at ou completed_at
      const { data: callsWithEvaluation, error: evalError } = await supabase
        .from('calls')
        .select('evaluation, completed_at, scheduled_at')
        .not('evaluation', 'is', null)

      if (evalError) throw evalError
      
      // Filtrar avaliações dos últimos 30 dias usando evaluated_at ou completed_at como fallback
      const ratings = ((callsWithEvaluation as any[]) || [])
        .filter((call: any) => {
          if (!call.evaluation || typeof call.evaluation !== 'object') return false
          
          const evaluation = call.evaluation as { rating: number; evaluated_at?: string }
          const evaluationDate = evaluation.evaluated_at 
            ? new Date(evaluation.evaluated_at)
            : call.completed_at 
            ? new Date(call.completed_at)
            : new Date(call.scheduled_at)
          
          return evaluationDate >= thirtyDaysAgo
        })
        .map((call: any) => {
          const evaluation = call.evaluation as { rating: number }
          return evaluation.rating
        })
        .filter((rating) => typeof rating === 'number' && rating >= 1 && rating <= 5)
      
      const avgRating =
        ratings.length > 0
          ? (ratings.reduce((sum, rating) => sum + rating, 0) / ratings.length).toFixed(1)
          : '0.0'

      // Taxa de no-show (últimos 30 dias)
      const { data: allCalls, error: allCallsError } = await supabase
        .from('calls')
        .select('status')
        .gte('scheduled_at', thirtyDaysAgo.toISOString())
        .in('status', ['completed', 'no_show'])

      if (allCallsError) throw allCallsError
      const totalScheduled = (allCalls as any[])?.length || 0
      const noShows = (allCalls as any[])?.filter((c: any) => c.status === 'no_show').length || 0
      const noShowRate = totalScheduled > 0 ? ((noShows / totalScheduled) * 100).toFixed(1) : '0.0'

      // Calls por dia (últimos 30 dias)
      const { data: callsByDay, error: callsByDayError } = await supabase
        .from('calls')
        .select('scheduled_at, status')
        .gte('scheduled_at', thirtyDaysAgo.toISOString())
        .eq('status', 'completed')
        .order('scheduled_at', { ascending: true })

      if (callsByDayError) throw callsByDayError

      // Agrupar por dia
      const callsPerDay: Record<string, number> = {}
      ;(callsByDay as any[])?.forEach((call: any) => {
        const date = new Date(call.scheduled_at).toISOString().split('T')[0]
        callsPerDay[date] = (callsPerDay[date] || 0) + 1
      })

      return {
        callsThisMonth: callsThisMonth?.length || 0,
        activeClients: activeClientsCount,
        avgRating,
        noShowRate: `${noShowRate}%`,
        callsPerDay,
      }
    },
  })
}
