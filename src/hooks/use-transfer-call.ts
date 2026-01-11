import { useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import { toast } from 'sonner'

interface TransferCallData {
  callId: string
  oldSpecialistId: string
  oldGoogleEventId: string | null
  newSpecialistId: string
  scheduledAt: string
  participantName: string
  participantEmail: string
  topic?: string | null
}

export function useTransferCall() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (data: TransferCallData) => {
      // 1. Deletar evento antigo do Google Calendar (se existir)
      if (data.oldGoogleEventId) {
        try {
          const { error: deleteError } = await supabase.functions.invoke('google-calendar-delete', {
            body: {
              specialistId: data.oldSpecialistId,
              eventId: data.oldGoogleEventId,
            },
          })

          if (deleteError) {
            console.warn('Error deleting old calendar event:', deleteError)
            // Não falha a operação se não conseguir deletar
          }
        } catch (error) {
          console.warn('Error deleting old calendar event:', error)
        }
      }

      // 2. Atualizar call no banco com novo specialist_id
      const { data: updatedCall, error: updateError } = await supabase
        .from('calls')
        // @ts-ignore - Supabase type inference issue
        .update({ specialist_id: data.newSpecialistId } as any)
        .eq('id', data.callId)
        .select(`
          *,
          specialist:specialist_id(id, name, email)
        `)
        .single()

      if (updateError) throw updateError

      const callData = updatedCall as any

      // 3. Criar novo evento no Google Calendar do novo especialista
      if (callData.specialist) {
        try {
          const { data: calendarData, error: createError } = await supabase.functions.invoke(
            'google-calendar-create',
            {
              body: {
                specialistId: data.newSpecialistId,
                specialistName: (callData.specialist as any).name,
                scheduledAt: data.scheduledAt,
                clientEmail: data.participantEmail,
                clientName: data.participantName,
                topic: data.topic,
              },
            }
          )

          if (!createError && calendarData) {
            // 4. Atualizar call com novo google_event_id e meet_link
            await supabase
              .from('calls')
              // @ts-ignore - Supabase type inference issue
              .update({
                google_event_id: calendarData.eventId,
                meet_link: calendarData.hangoutLink || null,
              } as any)
              .eq('id', data.callId)
          } else {
            console.warn('Error creating new calendar event:', createError)
            // Não falha a operação se não conseguir criar evento
          }
        } catch (error) {
          console.warn('Error creating new calendar event:', error)
        }
      }

      return { success: true }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['calls'] })
      queryClient.invalidateQueries({ queryKey: ['admin', 'calls'] })
      toast.success('Call transferida com sucesso!')
    },
    onError: (error: any) => {
      console.error('Error transferring call:', error)
      toast.error('Erro ao transferir call', {
        description: error.message || 'Tente novamente',
      })
    },
  })
}
