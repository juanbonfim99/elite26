import { useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import { toast } from 'sonner'
import type { User } from '@/types'

interface SuspendSpecialistData {
  specialistId: string
  newSpecialistId?: string
  transferClients: boolean
}

export function useSuspendSpecialist() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (data: SuspendSpecialistData) => {
      // Atualizar status do especialista para suspended
      const { error: updateError } = await supabase
        .from('users')
        .update({ status: 'suspended' })
        .eq('id', data.specialistId)

      if (updateError) throw updateError

      // Se transferir clientes, atualizar subscriptions
      if (data.transferClients && data.newSpecialistId) {
        const { error: transferError } = await supabase
          .from('subscriptions')
          .update({ specialist_id: data.newSpecialistId })
          .eq('specialist_id', data.specialistId)
          .eq('status', 'active')

        if (transferError) throw transferError
      }

      // Cancelar calls futuras
      const { error: cancelCallsError } = await supabase
        .from('calls')
        .update({ status: 'cancelled' })
        .eq('specialist_id', data.specialistId)
        .in('status', ['scheduled', 'confirmed'])

      if (cancelCallsError) throw cancelCallsError

      // Aguardar trigger executar para incrementar remaining_calls das subscriptions afetadas
      // O trigger increment_calls_on_cancel incrementa automaticamente remaining_calls quando uma call é cancelada
      await new Promise(resolve => setTimeout(resolve, 500))

      return { success: true }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'specialists'] })
      queryClient.invalidateQueries({ queryKey: ['subscriptions'] })
      queryClient.invalidateQueries({ queryKey: ['calls'] })
      toast.success('Especialista suspenso com sucesso!')
    },
    onError: (error: any) => {
      console.error('Error suspending specialist:', error)
      toast.error('Erro ao suspender especialista', {
        description: error.message || 'Tente novamente',
      })
    },
  })
}
