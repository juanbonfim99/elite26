import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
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
          client:client_id(id, name, email, phone, avatar_url, company_name),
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
      
      console.log('✅ [useSubscriptions] Fetched', (data as any)?.length, 'subscriptions')
      if (data && data.length > 0) {
        const firstSub = data[0] as any
        console.log('📊 First subscription:', {
          id: firstSub.id,
          remaining_calls: firstSub.remaining_calls,
          total_calls: firstSub.total_calls,
          calls_utilizadas: firstSub.total_calls - firstSub.remaining_calls
        })
      }
      
      return data as unknown as Subscription[]
    },
    enabled: !!params?.clientId || !!params?.specialistId,
    staleTime: 0, // Sempre considerar stale para refetch imediato
    gcTime: 5 * 60 * 1000, // 5 minutos de cache
  })
}

interface UpdateSubscriptionNotesParams {
  subscriptionId: string
  specialistNotes: string
}

/**
 * Hook para atualizar as notas do especialista em uma subscription
 */
export function useUpdateSubscriptionNotes() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ subscriptionId, specialistNotes }: UpdateSubscriptionNotesParams) => {
      console.log('📝 [useUpdateSubscriptionNotes] Updating specialist notes for subscription:', subscriptionId)

      // Primeiro fazer o update
      const { error: updateError } = await supabase
        .from('subscriptions')
        // @ts-ignore - Supabase type inference issue
        .update({ specialist_notes: specialistNotes.trim() || null } as any)
        .eq('id', subscriptionId)

      if (updateError) {
        console.error('❌ [useUpdateSubscriptionNotes] Update error:', updateError)
        throw updateError
      }

      // Depois buscar a subscription atualizada
      const { data, error: selectError } = await supabase
        .from('subscriptions')
        .select('id, specialist_notes, updated_at')
        .eq('id', subscriptionId)
        .single()

      if (selectError) {
        console.error('❌ [useUpdateSubscriptionNotes] Select error:', selectError)
        throw selectError
      }

      console.log('✅ [useUpdateSubscriptionNotes] Notes updated successfully')
      return data
    },
    onSuccess: () => {
      console.log('🔄 [useUpdateSubscriptionNotes] Invalidating queries...')
      queryClient.invalidateQueries({ queryKey: ['subscriptions'] })
      console.log('✅ [useUpdateSubscriptionNotes] Queries invalidated')
    },
    onError: (error) => {
      console.error('💥 [useUpdateSubscriptionNotes] Mutation error:', error)
    },
  })
}
