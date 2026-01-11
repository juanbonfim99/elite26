import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import { toast } from 'sonner'
import type { SpecialistSubstitute } from '@/types'
// import type { User } from '@/types' // Não usado

export function useSubstitutes(specialistId: string) {
  return useQuery({
    queryKey: ['substitutes', specialistId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('specialist_substitutes')
        .select(`
          *,
          substitute:substitute_id(id, name, email, status)
        `)
        .eq('specialist_id', specialistId)
        .order('priority', { ascending: true })

      if (error) throw error
      return data as unknown as SpecialistSubstitute[]
    },
    enabled: !!specialistId,
  })
}

interface SetSubstitutesData {
  specialistId: string
  substitutes: Array<{
    substituteId: string
    priority: number
  }>
}

export function useSetSubstitutes() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (data: SetSubstitutesData) => {
      // Deletar substitutos existentes
      const { error: deleteError } = await supabase
        .from('specialist_substitutes')
        .delete()
        .eq('specialist_id', data.specialistId)

      if (deleteError) throw deleteError

      // Inserir novos substitutos
      if (data.substitutes.length > 0) {
        const { error: insertError } = await supabase
          .from('specialist_substitutes')
          .insert(
            data.substitutes.map((sub) => ({
              specialist_id: data.specialistId,
              substitute_id: sub.substituteId,
              priority: sub.priority,
            })) as any
          )

        if (insertError) throw insertError
      }

      // Atualizar status do especialista para temporarily_unavailable
      const { error: updateError } = await supabase
        .from('users')
        // @ts-ignore - Supabase type inference issue
        .update({ status: 'temporarily_unavailable' } as any)
        .eq('id', data.specialistId)

      if (updateError) throw updateError

      return { success: true }
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['substitutes', variables.specialistId] })
      queryClient.invalidateQueries({ queryKey: ['admin', 'specialists'] })
      toast.success('Substitutos configurados com sucesso!')
    },
    onError: (error: any) => {
      console.error('Error setting substitutes:', error)
      toast.error('Erro ao configurar substitutos', {
        description: error.message || 'Tente novamente',
      })
    },
  })
}
