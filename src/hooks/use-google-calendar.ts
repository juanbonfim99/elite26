import { useMutation } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'

interface CreateCalendarEventParams {
  specialistId: string
  specialistName: string // NOVO
  scheduledAt: string // ISO date
  clientEmail: string
  clientName: string
  topic?: string
}

interface DeleteCalendarEventParams {
  specialistId: string
  eventId: string
}

interface CalendarEvent {
  id: string
  summary: string
  start: string
  end: string
}

interface GetEventsParams {
  specialistId: string
  date: string // YYYY-MM-DD
}

/**
 * Hook para criar evento no Google Calendar
 * Usado quando uma call é agendada
 */
export function useCreateCalendarEvent() {
  return useMutation({
    mutationFn: async (params: CreateCalendarEventParams) => {
      console.log('📅 Criando evento no Google Calendar...', params)

      const { data, error } = await supabase.functions.invoke('google-calendar-create', {
        body: params,
      })

      if (error) {
        console.error('❌ Erro ao criar evento:', error)
        throw error
      }

      if (!data.success) {
        console.error('❌ Edge Function retornou erro:', data.error)
        throw new Error(data.error || 'Erro ao criar evento no calendário')
      }

      console.log('✅ Evento criado:', data.eventId)
      if (data.hangoutLink) {
        console.log('🎥 Meet link gerado:', data.hangoutLink)
      }
      
      return {
        eventId: data.eventId as string,
        htmlLink: data.htmlLink as string,
        hangoutLink: data.hangoutLink as string | null,
      }
    },
  })
}

/**
 * Hook para deletar evento do Google Calendar
 * Usado quando uma call é cancelada
 */
export function useDeleteCalendarEvent() {
  return useMutation({
    mutationFn: async (params: DeleteCalendarEventParams) => {
      console.log('🗑️ Deletando evento do Google Calendar...', params)

      const { data, error } = await supabase.functions.invoke('google-calendar-delete', {
        body: params,
      })

      if (error) {
        console.error('❌ Erro ao deletar evento:', error)
        throw error
      }

      if (!data.success) {
        console.error('❌ Edge Function retornou erro:', data.error)
        throw new Error(data.error || 'Erro ao deletar evento do calendário')
      }

      console.log('✅ Evento deletado')
      return data
    },
  })
}

/**
 * Hook para buscar eventos do Google Calendar de um dia específico
 * Usado para verificar disponibilidade real do especialista
 */
export function useGetCalendarEvents() {
  return useMutation({
    mutationFn: async (params: GetEventsParams) => {
      console.log('📅 Buscando eventos do Google Calendar...', params)

      const { data, error } = await supabase.functions.invoke('google-calendar-events', {
        body: params,
      })

      if (error) {
        console.error('❌ Erro ao buscar eventos:', error)
        throw error
      }

      console.log(`✅ ${data.events?.length || 0} eventos encontrados`)
      return (data.events || []) as CalendarEvent[]
    },
  })
}
