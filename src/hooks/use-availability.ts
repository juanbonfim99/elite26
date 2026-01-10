import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import type { SpecialistAvailability, DayOfWeek } from '@/types'

interface UseAvailabilityParams {
  specialistId?: string
}

export function useAvailability(params?: UseAvailabilityParams) {
  return useQuery({
    queryKey: ['availability', params?.specialistId],
    queryFn: async () => {
      if (!params?.specialistId) return []

      const { data, error } = await supabase
        .from('specialist_availability')
        .select('*')
        .eq('specialist_id', params.specialistId)
        .eq('is_available', true)
        .order('day_of_week', { ascending: true })
        .order('start_time', { ascending: true })

      if (error) throw error
      return data as SpecialistAvailability[]
    },
    enabled: !!params?.specialistId,
  })
}

interface CreateAvailabilityData {
  specialist_id: string
  day_of_week: DayOfWeek
  start_time: string
  end_time: string
}

export function useCreateAvailability() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (data: CreateAvailabilityData) => {
      const { data: result, error } = await supabase
        .from('specialist_availability')
        .insert([data])
        .select()
        .single()

      if (error) throw error
      return result
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['availability', variables.specialist_id] })
    },
  })
}

export function useUpdateAvailability() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ id, ...data }: Partial<SpecialistAvailability> & { id: string }) => {
      const { data: result, error } = await supabase
        .from('specialist_availability')
        .update(data)
        .eq('id', id)
        .select()
        .single()

      if (error) throw error
      return result
    },
    onSuccess: (result) => {
      queryClient.invalidateQueries({ queryKey: ['availability', result.specialist_id] })
    },
  })
}

export function useDeleteAvailability() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ id, specialistId }: { id: string; specialistId: string }) => {
      const { error } = await supabase
        .from('specialist_availability')
        .delete()
        .eq('id', id)

      if (error) throw error
      return { id, specialistId }
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['availability', data.specialistId] })
    },
  })
}

export function useUpdateCallInterval() {
  return useMutation({
    mutationFn: async ({ userId, interval }: { userId: string; interval: number }) => {
      const { data, error } = await supabase
        .from('users')
        .update({ call_interval_minutes: interval })
        .eq('id', userId)
        .select()
        .single()

      if (error) throw error
      return data
    },
  })
}
