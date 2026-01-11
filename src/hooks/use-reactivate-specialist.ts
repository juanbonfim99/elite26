import { useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import { toast } from 'sonner'

interface ReactivateSpecialistData {
  specialistId: string
}

export function useReactivateSpecialist() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (data: ReactivateSpecialistData) => {
      // Atualizar status do especialista para available
      const { error: updateError } = await supabase
        .from('users')
        // @ts-ignore - Supabase type inference issue
        .update({ status: 'available' } as any)
        .eq('id', data.specialistId)
        .eq('role', 'specialist')

      if (updateError) throw updateError

      return { success: true }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'specialists'] })
      toast.success('Especialista reativado com sucesso!')
    },
    onError: (error: any) => {
      console.error('Error reactivating specialist:', error)
      toast.error('Erro ao reativar especialista', {
        description: error.message || 'Tente novamente',
      })
    },
  })
}
