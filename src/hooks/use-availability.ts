import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import type { DayOfWeek } from '@/types'

interface AvailabilityDatesParams {
  subscriptionId: string
  specialistId: string
  page: number
}

interface AvailabilityDatesResponse {
  dates: Array<{
    date: string // YYYY-MM-DD
    slotsCount: number
  }>
  totalPages: number
  currentPage: number
  minDate: string
  reason: 'no_restriction' | 'first_call' | 'after_30_days'
}

interface AvailabilitySlotsParams {
  specialistId: string
  date: string // YYYY-MM-DD
}

interface AvailabilitySlotsResponse {
  allSlots: string[]
  availableSlots: string[]
  occupiedSlots: string[]
}

/**
 * Hook para buscar datas disponíveis (com paginação)
 * Considera regra Elite: 30 dias + 21 dias de disponibilidade
 */
export function useAvailabilityDates() {
  return useMutation({
    mutationFn: async (params: AvailabilityDatesParams) => {
      console.log('📅 Buscando datas disponíveis...', params)

      if (!params.subscriptionId || !params.specialistId) {
        throw new Error('Parâmetros inválidos: subscriptionId e specialistId são obrigatórios')
      }

      const { data, error } = await supabase.functions.invoke('availability-dates', {
        body: params,
      })

      if (error) {
        console.error('❌ Erro ao buscar datas:', error)
        throw new Error(error.message || 'Erro ao buscar datas disponíveis')
      }

      if (!data || !data.success) {
        const errorMessage = data?.error || 'Erro desconhecido ao buscar datas disponíveis'
        console.error('❌ Edge Function retornou erro:', errorMessage)
        throw new Error(errorMessage)
      }

      console.log(`✅ ${data.dates.length} datas encontradas (página ${params.page}/3)`)
      
      if (data.reason === 'first_call') {
        console.log('ℹ️ Primeira call - disponível a partir de:', data.minDate)
      } else if (data.reason === 'after_30_days') {
        console.log('ℹ️ Próxima call após período de 30 dias - disponível a partir de:', data.minDate)
      }

      return data as AvailabilityDatesResponse
    },
  })
}

/**
 * Hook para buscar slots de um dia específico
 * Retorna TODOS os slots (disponíveis + ocupados) para UI
 */
export function useAvailabilitySlots() {
  return useMutation({
    mutationFn: async (params: AvailabilitySlotsParams) => {
      console.log('⏰ [useAvailabilitySlots] Buscando slots do dia:', params.date)
      const startTime = Date.now()

      // Criar promise com timeout de 30 segundos
      const timeoutPromise = new Promise((_, reject) => {
        setTimeout(() => reject(new Error('Timeout: A busca de horários demorou muito. Tente novamente.')), 30000)
      })

      const fetchPromise = supabase.functions.invoke('availability-slots', {
        body: params,
      })

      try {
        const { data, error } = await Promise.race([fetchPromise, timeoutPromise]) as any

        const duration = Date.now() - startTime
        console.log(`⏱️ [useAvailabilitySlots] Tempo de resposta: ${duration}ms`)

        if (error) {
          console.error('❌ [useAvailabilitySlots] Erro ao buscar slots:', error)
          throw new Error('Não foi possível carregar os horários. Verifique sua conexão e tente novamente.')
        }

        if (!data || !data.success) {
          console.error('❌ [useAvailabilitySlots] Edge Function retornou erro:', data?.error)
          throw new Error(data?.error || 'Erro ao buscar horários disponíveis.')
        }

        console.log(`✅ [useAvailabilitySlots] ${data.availableSlots?.length || 0}/${data.allSlots?.length || 0} slots disponíveis`)

        return data as AvailabilitySlotsResponse
      } catch (error: any) {
        console.error('💥 [useAvailabilitySlots] Exceção capturada:', error)
        throw new Error(error.message || 'Erro inesperado ao buscar horários.')
      }
    },
    retry: 2, // Tentar até 2 vezes
    retryDelay: 1000, // 1 segundo entre tentativas
  })
}

// ========================================
// Hooks para Specialist Availability Management
// ========================================

interface UseAvailabilityParams {
  specialistId?: string
}

interface CreateAvailabilityData {
  specialist_id: string
  day_of_week: DayOfWeek
  start_time: string
  end_time: string
}

interface DeleteAvailabilityData {
  id: string
  specialistId: string
}

/**
 * Hook para buscar availability do especialista
 */
export function useAvailability(params?: UseAvailabilityParams) {
  return useQuery({
    queryKey: ['specialist_availability', params?.specialistId],
    queryFn: async () => {
      if (!params?.specialistId) return []

      const { data, error } = await supabase
        .from('specialist_availability')
        .select(`
          *,
          updated_by_user:users!specialist_availability_last_updated_by_fkey(id, name, email, role)
        `)
        .eq('specialist_id', params.specialistId)
        .eq('is_available', true)
        .order('day_of_week')
        .order('start_time')

      if (error) throw error
      return data
    },
    enabled: !!params?.specialistId,
  })
}

/**
 * Hook para criar bloco de disponibilidade
 */
export function useCreateAvailability() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (data: CreateAvailabilityData) => {
      const { data: result, error } = await supabase
        .from('specialist_availability')
        .insert(data as any)
        .select()
        .single()

      if (error) throw error
      return result
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ['specialist_availability', variables.specialist_id],
      })
    },
  })
}

/**
 * Hook para deletar bloco de disponibilidade
 */
export function useDeleteAvailability() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (data: DeleteAvailabilityData) => {
      const { error } = await supabase
        .from('specialist_availability')
        .delete()
        .eq('id', data.id)
        .eq('specialist_id', data.specialistId)

      if (error) throw error
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ['specialist_availability', variables.specialistId],
      })
    },
  })
}

/**
 * Hook para atualizar intervalo entre calls
 */
export function useUpdateCallInterval() {
  return useMutation({
    mutationFn: async ({ userId, interval }: { userId: string; interval: number }) => {
      const { data, error } = await supabase
        .from('users')
        // @ts-expect-error - Supabase type inference issue with update method
        .update({ call_interval_minutes: interval } as Record<string, unknown>)
        .eq('id', userId)
        .select()
        .single()

      if (error) throw error
      return data
    },
  })
}
