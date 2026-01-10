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
      console.log('🔄 [useSubscriptions] Fetching subscriptions...', params)
      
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

      if (error) {
        console.error('❌ [useSubscriptions] Error:', error)
        throw error
      }
      
      console.log('✅ [useSubscriptions] Fetched', data?.length, 'subscriptions')
      if (data && data.length > 0) {
        console.log('📊 First subscription:', {
          id: data[0].id,
          remaining_calls: data[0].remaining_calls,
          total_calls: data[0].total_calls,
          calls_utilizadas: data[0].total_calls - data[0].remaining_calls
        })
      }
      
      return data as unknown as Subscription[]
    },
    enabled: !!params?.clientId || !!params?.specialistId,
    staleTime: 0, // Sempre considerar stale para refetch imediato
    gcTime: 5 * 60 * 1000, // 5 minutos de cache
  })
}
