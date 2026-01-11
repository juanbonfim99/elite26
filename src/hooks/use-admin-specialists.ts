import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import type { User } from '@/types'
import { toast } from 'sonner'

interface UseAdminSpecialistsParams {
  search?: string
  status?: 'available' | 'temporarily_unavailable' | 'suspended'
}

export function useAdminSpecialists(params?: UseAdminSpecialistsParams) {
  return useQuery({
    queryKey: ['admin', 'specialists', params],
    queryFn: async () => {
      let query = supabase
        .from('users')
        .select('*')
        .eq('role', 'specialist')
        .order('created_at', { ascending: false })

      if (params?.search) {
        query = query.or(`name.ilike.%${params.search}%,email.ilike.%${params.search}%`)
      }

      if (params?.status) {
        query = query.eq('status', params.status)
      }

      const { data, error } = await query

      if (error) throw error
      return data as User[]
    },
  })
}

interface CreateSpecialistData {
  name: string
  email: string
  password: string
  whatsapp_number?: string
}

export function useCreateSpecialist() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (data: CreateSpecialistData) => {
      // Verificar se o email já existe
      const { data: existingUser } = await supabase
        .from('users')
        .select('id, auth_id, email')
        .eq('email', data.email)
        .single()

      if (existingUser) {
        throw new Error('Já existe um usuário com este email')
      }

      // Criar usuário no auth.users via Edge Function
      const { data: authData, error: authError } = await supabase.functions.invoke('admin-create-user', {
        body: {
          email: data.email,
          password: data.password,
          userMetadata: {
            name: data.name,
          },
        },
      })

      if (authError) throw authError
      if (!authData?.user?.id) throw new Error('Falha ao criar usuário no Auth')

      // Verificar se o usuário já existe na tabela users (caso de retry)
      const { data: existingUserByAuthId } = await supabase
        .from('users')
        .select('*')
        .eq('auth_id', authData.user.id)
        .single()

      if (existingUserByAuthId) {
        // Se já existe, atualizar os dados e retornar
        const updatePayload: Record<string, unknown> = {
          name: data.name,
          email: data.email,
          whatsapp_number: data.whatsapp_number || null,
          role: 'specialist',
          status: 'available',
        }
        const { data: updatedUser, error: updateError } = await supabase
          .from('users')
          // @ts-expect-error - Supabase type inference issue with update method
          .update(updatePayload)
          .eq('auth_id', authData.user.id)
          .select()
          .single()

        if (updateError) {
          // Se falhar ao atualizar, tentar deletar o usuário do auth
          await supabase.functions.invoke('admin-delete-user', {
            body: { userId: authData.user.id },
          })
          throw updateError
        }

        return updatedUser as any as User
      }

      // Criar registro na tabela users
      const { data: userData, error: userError } = await supabase
        .from('users')
        .insert({
          auth_id: authData.user.id,
          name: data.name,
          email: data.email,
          whatsapp_number: data.whatsapp_number || null,
          role: 'specialist',
          status: 'available',
        } as any)
        .select()
        .single()

      if (userError) {
        // Se falhar com erro de duplicata, verificar se o usuário foi criado
        if (userError.code === '23505') {
          // Constraint violation - usuário já existe
          const { data: existingUser } = await supabase
            .from('users')
            .select('*')
            .eq('auth_id', authData.user.id)
            .single()

          if (existingUser) {
            return existingUser as User
          }
        }
        
        // Se falhar, tentar deletar o usuário do auth
        await supabase.functions.invoke('admin-delete-user', {
          body: { userId: authData.user.id },
        })
        throw userError
      }

      return userData as any as User
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'specialists'] })
      toast.success('Especialista criado com sucesso!')
    },
    onError: (error: any) => {
      console.error('Error creating specialist:', error)
      toast.error('Erro ao criar especialista', {
        description: error.message || 'Tente novamente',
      })
    },
  })
}

interface UpdateSpecialistData {
  id: string
  name?: string
  phone?: string
  whatsapp_number?: string
}

export function useUpdateSpecialist() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (data: UpdateSpecialistData) => {
      console.log('🔄 [useUpdateSpecialist] Updating specialist:', data)
      
      // Preparar objeto de atualização apenas com campos que foram fornecidos
      const updateData: any = {}
      if (data.name !== undefined && data.name !== null) {
        updateData.name = data.name
      }
      if (data.phone !== undefined) {
        updateData.phone = data.phone || null
      }
      if (data.whatsapp_number !== undefined) {
        updateData.whatsapp_number = data.whatsapp_number || null
      }

      // Verificar se há algo para atualizar
      if (Object.keys(updateData).length === 0) {
        console.warn('⚠️ [useUpdateSpecialist] No fields to update')
        throw new Error('Nenhum campo para atualizar')
      }

      console.log('📝 [useUpdateSpecialist] Update data:', updateData)

      // Primeiro, fazer o update
      const { error: updateError, count } = await supabase
        .from('users')
        // @ts-expect-error - Supabase type inference issue with update method
        .update(updateData as Record<string, unknown>)
        .eq('id', data.id)
        .eq('role', 'specialist')

      if (updateError) {
        console.error('❌ [useUpdateSpecialist] Update error:', updateError)
        throw updateError
      }

      console.log('✅ [useUpdateSpecialist] Update successful, rows affected:', count)

      // Depois, buscar o usuário atualizado
      const { data: updated, error: selectError } = await supabase
        .from('users')
        .select('*')
        .eq('id', data.id)
        .eq('role', 'specialist')
        .single()

      if (selectError) {
        console.error('❌ [useUpdateSpecialist] Select error:', selectError)
        throw selectError
      }
      if (!updated) {
        console.error('❌ [useUpdateSpecialist] User not found after update')
        throw new Error('Usuário não encontrado após atualização')
      }

      const userData = updated as any
      console.log('✅ [useUpdateSpecialist] User retrieved:', userData.id)
      return userData as User
    },
    onSuccess: () => {
      console.log('✅ [useUpdateSpecialist] onSuccess, invalidating queries...')
      // Invalidar todas as queries relacionadas a especialistas
      queryClient.invalidateQueries({ queryKey: ['admin', 'specialists'] })
      // Invalidar queries de métricas que podem incluir este especialista
      queryClient.invalidateQueries({ queryKey: ['admin', 'specialist-metrics'] })
      queryClient.invalidateQueries({ queryKey: ['admin', 'specialist-detailed-metrics'] })
      // Forçar refetch da lista de especialistas
      queryClient.refetchQueries({ queryKey: ['admin', 'specialists'] })
      toast.success('Especialista atualizado com sucesso!')
    },
    onError: (error: any) => {
      console.error('Error updating specialist:', error)
      toast.error('Erro ao atualizar especialista', {
        description: error.message || 'Tente novamente',
      })
    },
  })
}

export function useResetSpecialistPassword() {
  return useMutation({
    mutationFn: async (userId: string) => {
      // Gerar senha temporária
      const tempPassword = Math.random().toString(36).slice(-12) + 'A1!'

      // Resetar senha via Edge Function
      const { error } = await supabase.functions.invoke('admin-reset-password', {
        body: {
          userId,
          newPassword: tempPassword,
        },
      })

      if (error) throw error

      return { tempPassword }
    },
    onError: (error: any) => {
      console.error('Error resetting password:', error)
      toast.error('Erro ao resetar senha', {
        description: error.message || 'Tente novamente',
      })
    },
  })
}
