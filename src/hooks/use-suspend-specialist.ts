import { useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import { toast } from 'sonner'
// import type { User } from '@/types' // Não usado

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
        // @ts-ignore - Supabase type inference issue
        .update({ status: 'suspended' } as any)
        .eq('id', data.specialistId)

      if (updateError) throw updateError

      // Se transferir clientes, atualizar subscriptions
      if (data.transferClients && data.newSpecialistId) {
        const { error: transferError } = await supabase
          .from('subscriptions')
          // @ts-ignore - Supabase type inference issue
          .update({ specialist_id: data.newSpecialistId } as any)
          .eq('specialist_id', data.specialistId)
          .eq('status', 'active')

        if (transferError) throw transferError
      }

      // Cancelar calls futuras
      const { error: cancelCallsError } = await supabase
        .from('calls')
        // @ts-ignore - Supabase type inference issue
        .update({ status: 'cancelled' } as any)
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
