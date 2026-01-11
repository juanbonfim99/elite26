import { useQuery } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import type { Call } from '@/types'

interface UseAdminCallsParams {
  specialistId?: string
  clientId?: string
  status?: Call['status'][]
  dateRange?: { start: Date; end: Date }
  search?: string
}

export function useAdminCalls(params?: UseAdminCallsParams) {
  return useQuery({
    queryKey: ['admin', 'calls', params],
    queryFn: async () => {
      let query = supabase
        .from('calls')
        .select(`
          *,
          subscription:subscription_id(
            id,
            client:client_id(id, name, email, avatar_url),
            product:product_id(id, name, type)
          ),
          specialist:specialist_id(id, name, email, avatar_url)
        `)
        .order('scheduled_at', { ascending: false })

      if (params?.specialistId) {
        query = query.eq('specialist_id', params.specialistId)
      }

      if (params?.status && params.status.length > 0) {
        query = query.in('status', params.status)
      }

      if (params?.dateRange) {
        query = query
          .gte('scheduled_at', params.dateRange.start.toISOString())
          .lte('scheduled_at', params.dateRange.end.toISOString())
      }

      const { data, error } = await query

      if (error) throw error

      // Filtrar por clientId se necessário (fazer no backend seria melhor)
      let filteredData = data
      if (params?.clientId && filteredData) {
        filteredData = filteredData.filter((call: any) => {
          const subscription = call.subscription
          return subscription?.client?.id === params.clientId
        })
      }

      // Filtrar por busca (participante/assunto)
      if (params?.search && filteredData) {
        const searchLower = params.search.toLowerCase()
        filteredData = filteredData.filter((call: any) => {
          return (
            call.participant_name?.toLowerCase().includes(searchLower) ||
            call.participant_email?.toLowerCase().includes(searchLower) ||
            call.topic?.toLowerCase().includes(searchLower)
          )
        })
      }

      return filteredData as unknown as Call[]
    },
  })
}
