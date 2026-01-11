import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import type { Call } from '@/types'
import { useCreateCalendarEvent, useDeleteCalendarEvent } from './use-google-calendar'

interface UseCallsParams {
  clientId?: string
  specialistId?: string
  subscriptionId?: string
  status?: 'scheduled' | 'confirmed' | 'completed' | 'cancelled' | 'no_show' | ('scheduled' | 'confirmed' | 'completed' | 'cancelled' | 'no_show')[]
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
          id,
          subscription_id,
          specialist_id,
          participant_name,
          participant_email,
          is_client_participating,
          scheduled_at,
          google_event_id,
          status,
          topic,
          client_notes,
          specialist_notes,
          created_at,
          updated_at,
          completed_at,
          meet_link,
          evaluation,
          subscription:subscription_id(
            id,
            total_calls,
            remaining_calls,
            client:client_id(id, name, email, avatar_url),
            product:product_id(id, name, type)
          ),
          specialist:specialist_id(id, name, email, whatsapp_number, avatar_url)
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
        if (Array.isArray(params.status)) {
          query = query.in('status', params.status)
        } else {
          query = query.eq('status', params.status)
        }
      }

      if (params?.dateRange) {
        query = query
          .gte('scheduled_at', params.dateRange.start.toISOString())
          .lte('scheduled_at', params.dateRange.end.toISOString())
      }

      let { data, error } = await query

      // Filtrar por clientId se necessário (fazer no backend é mais eficiente)
      if (params?.clientId && data) {
        data = data.filter((call: any) => {
          const subscription = call.subscription as any
          return subscription?.client?.id === params.clientId
        })
      }

      if (error) throw error

      return data as unknown as Call[]
    },
  })
}

interface CreateCallData {
  subscription_id: string
  specialist_id: string
  scheduled_at: string // ISO date
  participant_name: string
  participant_email: string
  is_client_participating: boolean
  topic?: string
  client_notes?: string
}

/**
 * Hook para criar uma call
 * Automaticamente cria evento no Google Calendar se o especialista tiver conectado
 */
export function useCreateCall() {
  const queryClient = useQueryClient()
  const createCalendarEvent = useCreateCalendarEvent()

  return useMutation({
    mutationFn: async (callData: CreateCallData) => {
      console.log('📞 [1/4] Criando call no banco...', { 
        subscription_id: callData.subscription_id,
        scheduled_at: callData.scheduled_at 
      })

      // 1. Criar call no banco
      const { data: call, error: callError } = await supabase
        .from('calls')
        .insert({
          ...callData,
          status: 'scheduled',
        } as any)
        .select(`
          *,
          specialist:specialist_id(id, name, email, whatsapp_number, google_calendar_id)
        `)
        .single()

      if (callError) {
        console.error('❌ Erro ao criar call:', callError)
        throw callError
      }

      console.log('✅ [1/4] Call criada (trigger deve ter decrementado remaining_calls):', (call as any)?.id)

      // 2. Criar evento no Google Calendar (se especialista tiver conectado)
      const specialist = (call as any)?.specialist
      if (specialist?.google_calendar_id) {
        try {
          console.log('📅 [2/4] Criando evento no Google Calendar...')
          
          const { eventId, hangoutLink } = await createCalendarEvent.mutateAsync({
            specialistId: callData.specialist_id,
            specialistName: specialist.name,
            scheduledAt: callData.scheduled_at,
            clientEmail: callData.participant_email,
            clientName: callData.participant_name,
            topic: callData.topic,
          })

          // 3. Salvar google_event_id E meet_link na call
          const { error: updateError } = await supabase
            .from('calls')
            // @ts-expect-error - Supabase type inference issue with update method
            .update({ 
              google_event_id: eventId,
              meet_link: hangoutLink,
            } as Record<string, unknown>)
            .eq('id', (call as any)?.id)

          if (updateError) {
            console.warn('⚠️ Evento criado mas não foi possível salvar IDs:', updateError)
          } else {
            console.log('✅ [3/4] Evento criado e sincronizado:', eventId)
            if (hangoutLink) {
              console.log('🎥 Meet link salvo:', hangoutLink)
            }
          }
        } catch (error) {
          console.warn('⚠️ Call criada mas evento no calendário falhou:', error)
          // Não propagar erro - call foi criada com sucesso
        }
      } else {
        console.log('ℹ️ [2/4] Especialista sem Google Calendar conectado - pulando')
      }

      // 4. Aguardar trigger executar
      await new Promise(resolve => setTimeout(resolve, 500))
      console.log('✅ [4/4] Agendamento completo')

      return call
    },
    onSuccess: () => {
      console.log('🔄 Invalidando queries (calls + subscriptions)...')
      queryClient.invalidateQueries({ queryKey: ['calls'] })
      queryClient.invalidateQueries({ queryKey: ['subscriptions'] })
      // Força refetch imediato para garantir atualização na UI
      queryClient.refetchQueries({ queryKey: ['subscriptions'] })
      console.log('✅ Queries invalidadas e refetch forçado - UI deve atualizar remaining_calls')
    },
    onError: (error) => {
      console.error('💥 Erro no useCreateCall:', error)
    },
  })
}

interface CancelCallData {
  callId: string
  specialistId: string
  googleEventId?: string | null
  cancellationReason?: string
  cancelledBy: 'client' | 'specialist'
}

/**
 * Hook para cancelar uma call
 * Automaticamente deleta evento do Google Calendar se existir
 * Incrementa remaining_calls via trigger
 */
export function useCancelCall() {
  const queryClient = useQueryClient()
  const deleteCalendarEvent = useDeleteCalendarEvent()

  return useMutation({
    mutationFn: async ({ callId, specialistId, googleEventId, cancellationReason, cancelledBy }: CancelCallData) => {
      console.log('🚫 [1/3] Cancelando call...', { callId })

      // 1. Verificar status atual da call
      const { data: currentCall, error: fetchError } = await supabase
        .from('calls')
        .select('status, subscription_id')
        .eq('id', callId)
        .single()

      if (fetchError) {
        console.error('❌ Erro ao buscar call:', fetchError)
        throw fetchError
      }

      if ((currentCall as any)?.status === 'cancelled') {
        console.warn('⚠️ Call já estava cancelada. Pulando UPDATE.')
        throw new Error('Esta call já foi cancelada anteriormente.')
      }

      console.log('ℹ️ Status atual:', (currentCall as any)?.status, '→ cancelled')

      // 2. Atualizar status da call
      const updatePayload: Record<string, unknown> = {
        status: 'cancelled',
      }
      if (cancelledBy === 'specialist' && cancellationReason) {
        updatePayload.specialist_notes = cancellationReason
      }
      if (cancelledBy === 'client' && cancellationReason) {
        updatePayload.client_notes = cancellationReason
      }
      const { data: call, error: callError } = await supabase
        .from('calls')
        // @ts-expect-error - Supabase type inference issue with update method
        .update(updatePayload)
        .eq('id', callId)
        .select()
        .single()

      if (callError) {
        console.error('❌ Erro ao cancelar call:', callError)
        throw callError
      }

      console.log('✅ [1/3] Call cancelada (trigger deve ter incrementado remaining_calls)')

      // 2. Deletar evento do Google Calendar (se existir)
      if (googleEventId) {
        try {
          console.log('🗑️ [2/3] Deletando evento do Google Calendar...')
          
          await deleteCalendarEvent.mutateAsync({
            specialistId,
            eventId: googleEventId,
          })

          console.log('✅ [2/3] Evento deletado do calendário')
        } catch (error) {
          console.warn('⚠️ Call cancelada mas evento não foi deletado:', error)
          // Não propagar erro - call foi cancelada com sucesso
        }
      } else {
        console.log('ℹ️ [2/3] Sem evento no Google Calendar para deletar')
      }

      // 3. Aguardar trigger executar
      await new Promise(resolve => setTimeout(resolve, 500))
      console.log('✅ [3/3] Cancelamento completo')

      return call
    },
    onSuccess: () => {
      console.log('🔄 Invalidando queries (calls + subscriptions)...')
      queryClient.invalidateQueries({ queryKey: ['calls'] })
      queryClient.invalidateQueries({ queryKey: ['subscriptions'] })
      // Força refetch imediato para garantir atualização na UI
      queryClient.refetchQueries({ queryKey: ['subscriptions'] })
      console.log('✅ Queries invalidadas e refetch forçado - UI deve atualizar remaining_calls')
    },
    onError: (error) => {
      console.error('💥 Erro no useCancelCall:', error)
    },
  })
}

interface RescheduleCallData {
  callId: string
  specialistId: string
  specialistName: string
  oldGoogleEventId?: string | null
  newScheduledAt: string // ISO datetime
  participantName: string
  participantEmail: string
  topic?: string
}

/**
 * Hook para reagendar uma call
 * Deleta evento antigo e cria novo no Google Calendar
 */
export function useRescheduleCall() {
  const queryClient = useQueryClient()
  const createCalendarEvent = useCreateCalendarEvent()
  const deleteCalendarEvent = useDeleteCalendarEvent()

  return useMutation({
    mutationFn: async (data: RescheduleCallData) => {
      console.log('🔄 [1/4] Reagendando call...')

      const { callId, specialistId, specialistName, oldGoogleEventId, newScheduledAt, participantName, participantEmail, topic } = data

      // 1. Deletar evento antigo do Google Calendar (se existir)
      if (oldGoogleEventId) {
        try {
          console.log('🗑️ [2/4] Deletando evento antigo do Google Calendar...')
          await deleteCalendarEvent.mutateAsync({
            specialistId,
            eventId: oldGoogleEventId,
          })
          console.log('✅ Evento antigo deletado')
        } catch (error) {
          console.warn('⚠️ Erro ao deletar evento antigo:', error)
          // Continua mesmo se falhar
        }
      }

      // 2. Atualizar call no banco
      console.log('📝 [3/4] Atualizando call no banco...')
      const { data: call, error: updateError } = await supabase
        .from('calls')
        // @ts-ignore - Supabase type inference issue
        .update({
          scheduled_at: newScheduledAt,
          status: 'scheduled',
        } as any)
        .eq('id', callId)
        .select(`
          *,
          specialist:specialist_id(id, name, email, whatsapp_number, google_calendar_id)
        `)
        .single()

      if (updateError) {
        console.error('❌ Erro ao atualizar call:', updateError)
        throw updateError
      }

      console.log('✅ [3/4] Call atualizada')

      // 3. Criar novo evento no Google Calendar (se especialista tiver conectado)
      const specialist = (call as any)?.specialist
      let newEventId: string | null = null
      let newMeetLink: string | null = null

      if (specialist?.google_calendar_id) {
        try {
          console.log('📅 [4/4] Criando novo evento no Google Calendar...')
          
          const { eventId, hangoutLink } = await createCalendarEvent.mutateAsync({
            specialistId,
            specialistName,
            scheduledAt: newScheduledAt,
            clientEmail: participantEmail,
            clientName: participantName,
            topic,
          })

          newEventId = eventId
          newMeetLink = hangoutLink

          // 4. Salvar novo google_event_id e meet_link
          const { error: updateEventError } = await supabase
            .from('calls')
            // @ts-expect-error - Supabase type inference issue with update method
            .update({ 
              google_event_id: eventId,
              meet_link: hangoutLink,
            } as Record<string, unknown>)
            .eq('id', callId)

          if (updateEventError) {
            console.warn('⚠️ Evento criado mas não foi possível salvar IDs:', updateEventError)
          } else {
            console.log('✅ [4/4] Novo evento criado e sincronizado:', eventId)
            if (hangoutLink) {
              console.log('🎥 Meet link salvo:', hangoutLink)
            }
          }
        } catch (error) {
          console.warn('⚠️ Call reagendada mas evento no calendário falhou:', error)
          // Não propagar erro - call foi reagendada com sucesso
        }
      } else {
        console.log('ℹ️ [4/4] Especialista sem Google Calendar conectado - pulando')
      }

      return { ...(call as any), google_event_id: newEventId, meet_link: newMeetLink }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['calls'] })
      queryClient.invalidateQueries({ queryKey: ['subscriptions'] })
      queryClient.refetchQueries({ queryKey: ['calls'] })
    },
    onError: (error) => {
      console.error('💥 Erro no useRescheduleCall:', error)
    },
  })
}

interface EvaluateCallData {
  callId: string
  rating: number // 1-5
  comment: string
}

/**
 * Hook para avaliar uma call
 * Salva rating e comentário na tabela calls
 */
export function useEvaluateCall() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ callId, rating, comment }: EvaluateCallData) => {
      console.log('⭐ [1/5] Iniciando avaliação...', { callId, rating, comment })

      // Primeiro, buscar a call para garantir que existe
      const { data: existingCall, error: fetchError } = await supabase
        .from('calls')
        .select('id, status, evaluation')
        .eq('id', callId)
        .single()

      console.log('⭐ [2/5] Call encontrada:', existingCall)

      if (fetchError) {
        console.error('❌ Erro ao buscar call:', fetchError)
        throw new Error(`Erro ao buscar call: ${fetchError.message}`)
      }

      if (!existingCall) {
        console.error('❌ Call não encontrada')
        throw new Error('Call não encontrada')
      }

      const callData = existingCall as any

      if (callData.evaluation) {
        console.warn('⚠️ Call já foi avaliada:', callData.evaluation)
        throw new Error('Esta call já foi avaliada')
      }

      // Criar objeto de avaliação
      const evaluationData = {
        rating,
        comment,
        evaluated_at: new Date().toISOString(),
      }

      console.log('⭐ [3/5] Dados da avaliação:', evaluationData)

      // Salvar avaliação
      console.log('⭐ [4/5] Executando UPDATE...')
      const { data: updatedCall, error: updateError } = await supabase
        .from('calls')
        // @ts-expect-error - Supabase type inference issue with update method
        .update({ evaluation: evaluationData } as Record<string, unknown>)
        .eq('id', callId)
        .select('id, evaluation')
        .single()

      console.log('⭐ [5/5] Resultado do UPDATE:', { updatedCall, updateError })

      if (updateError) {
        console.error('❌ Erro no UPDATE:', updateError)
        throw new Error(`Erro ao salvar: ${updateError.message}`)
      }

      if (!updatedCall) {
        console.error('❌ Update não retornou dados')
        throw new Error('Falha ao salvar avaliação')
      }

      console.log('✅ Avaliação salva com sucesso!', updatedCall)

      return updatedCall
    },
    onSuccess: (data) => {
      console.log('🎉 onSuccess - dados:', data)
      console.log('🔄 Invalidando queries...')
      queryClient.invalidateQueries({ queryKey: ['calls'] })
      console.log('✅ Queries invalidadas')
    },
    onError: (error) => {
      console.error('💥 onError:', error)
    },
  })
}

interface UpdateCallNotesParams {
  callId: string
  specialistNotes: string
}

/**
 * Hook para atualizar as notas do especialista em uma call
 */
export function useUpdateCallNotes() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ callId, specialistNotes }: UpdateCallNotesParams) => {
      console.log('📝 [useUpdateCallNotes] Updating specialist notes...', {
        callId,
        notesLength: specialistNotes.length
      })

      const { data, error } = await supabase
        .from('calls')
        // @ts-ignore - Supabase type inference issue
        .update({ specialist_notes: specialistNotes.trim() || null } as any)
        .eq('id', callId)
        .select()
        .single()

      if (error) {
        console.error('❌ [useUpdateCallNotes] Error:', error)
        throw error
      }

      console.log('✅ [useUpdateCallNotes] Notes updated successfully')
      return data
    },
    onSuccess: () => {
      console.log('🔄 [useUpdateCallNotes] Invalidating queries...')
      queryClient.invalidateQueries({ queryKey: ['calls'] })
      console.log('✅ [useUpdateCallNotes] Queries invalidated')
    },
    onError: (error) => {
      console.error('💥 [useUpdateCallNotes] Mutation error:', error)
    },
  })
}

interface CompleteCallParams {
  callId: string
}

/**
 * Hook para marcar uma call como concluída
 */
export function useCompleteCall() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ callId }: CompleteCallParams) => {
      console.log('✅ [useCompleteCall] Marking call as completed...', { callId })

      // Primeiro verificar se a call pode ser marcada como concluída
      const { data: currentCall, error: fetchError } = await supabase
        .from('calls')
        .select('id, status, scheduled_at')
        .eq('id', callId)
        .single()

      if (fetchError) {
        console.error('❌ [useCompleteCall] Error fetching call:', fetchError)
        throw fetchError
      }

      if (!currentCall) {
        throw new Error('Call não encontrada')
      }

      const callData = currentCall as any

      if (callData.status === 'completed') {
        throw new Error('Esta call já foi marcada como concluída')
      }

      if (callData.status !== 'scheduled' && callData.status !== 'confirmed') {
        throw new Error('Esta call não pode ser marcada como concluída')
      }

      if (new Date(callData.scheduled_at) > new Date()) {
        throw new Error('Esta call ainda não iniciou')
      }

      // Atualizar o status para completed e adicionar completed_at
      const { data: call, error: updateError } = await supabase
        .from('calls')
        // @ts-ignore - Supabase type inference issue
        .update({
          status: 'completed',
          completed_at: new Date().toISOString(),
        } as any)
        .eq('id', callId)
        .select()
        .single()

      if (updateError) {
        console.error('❌ [useCompleteCall] Error updating call:', updateError)
        throw updateError
      }

      console.log('✅ [useCompleteCall] Call marked as completed successfully')
      return call
    },
    onSuccess: () => {
      console.log('🔄 [useCompleteCall] Invalidating queries...')
      queryClient.invalidateQueries({ queryKey: ['calls'] })
      queryClient.invalidateQueries({ queryKey: ['subscriptions'] })
      console.log('✅ [useCompleteCall] Queries invalidated')
    },
    onError: (error) => {
      console.error('💥 [useCompleteCall] Mutation error:', error)
    },
  })
}
