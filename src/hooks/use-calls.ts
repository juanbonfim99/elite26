import { useQuery } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import type { Call } from '@/types'

interface UseCallsParams {
  clientId?: string
  specialistId?: string
  subscriptionId?: string
  status?: 'scheduled' | 'confirmed' | 'completed' | 'cancelled' | 'no_show'
  dateRange?: {
    start: Date
    end: Date
  }
}

export function useCalls(params?: UseCallsParams) {
  return useQuery({
    queryKey: ['calls', params],
    queryFn: async () => {
      // Primeiro buscar calls
      let query = supabase
        .from('calls')
        .select(`
          *,
          subscription:subscription_id(
            id,
            total_calls,
            remaining_calls,
            client:client_id(id, name, email, avatar_url),
            product:product_id(id, name, type)
          ),
          specialist:specialist_id(id, name, email, whatsapp_number, avatar_url),
          evaluation:call_evaluations(id, rating, comment, created_at)
        `)
        .order('scheduled_at', { ascending: true })

      // Aplicar filtros
      if (params?.specialistId) {
        query = query.eq('specialist_id', params.specialistId)
      }

      if (params?.subscriptionId) {
        query = query.eq('subscription_id', params.subscriptionId)
      }

      if (params?.status) {
        query = query.eq('status', params.status)
      }

      if (params?.dateRange) {
        query = query
          .gte('scheduled_at', params.dateRange.start.toISOString())
          .lte('scheduled_at', params.dateRange.end.toISOString())
      }

      let { data, error } = await query

      // Filtrar por clientId se necessário (fazer no backend é mais eficiente)
      if (params?.clientId && data) {
        data = data.filter(call => {
          const subscription = call.subscription as any
          return subscription?.client?.id === params.clientId
        })
      }

      if (error) throw error
      
      return data as unknown as Call[]
    },
  })
}
