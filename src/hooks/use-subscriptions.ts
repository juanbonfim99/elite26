import { useQuery } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import type { Subscription } from '@/types'

interface UseSubscriptionsParams {
  clientId?: string
  specialistId?: string
  status?: 'active' | 'paused' | 'completed' | 'cancelled'
}

export function useSubscriptions(params?: UseSubscriptionsParams) {
  return useQuery({
    queryKey: ['subscriptions', params],
    queryFn: async () => {
      let query = supabase
        .from('subscriptions')
        .select(`
          *,
          client:client_id(id, name, email, phone, avatar_url),
          product:product_id(id, name, type, total_calls, description),
          specialist:specialist_id(id, name, email, whatsapp_number, avatar_url)
        `)
        .order('created_at', { ascending: false })

      // Aplicar filtros
      if (params?.clientId) {
        query = query.eq('client_id', params.clientId)
      }

      if (params?.specialistId) {
        query = query.eq('specialist_id', params.specialistId)
      }

      if (params?.status) {
        query = query.eq('status', params.status)
      }

      const { data, error } = await query

      if (error) throw error
      
      return data as unknown as Subscription[]
    },
    enabled: !!params?.clientId || !!params?.specialistId,
  })
}
