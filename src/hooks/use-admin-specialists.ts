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
        })
        .select()
        .single()

      if (userError) {
        // Se falhar, tentar deletar o usuário do auth
        await supabase.functions.invoke('admin-delete-user', {
          body: { userId: authData.user.id },
        })
        throw userError
      }

      return userData as User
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
      const { data: updated, error } = await supabase
        .from('users')
        .update({
          name: data.name,
          phone: data.phone,
          whatsapp_number: data.whatsapp_number,
        })
        .eq('id', data.id)
        .select()
        .single()

      if (error) throw error
      return updated as User
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'specialists'] })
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
    onSuccess: (data) => {
      toast.success('Senha resetada com sucesso!', {
        description: `Nova senha temporária: ${data.tempPassword}`,
        duration: 10000,
      })
    },
    onError: (error: any) => {
      console.error('Error resetting password:', error)
      toast.error('Erro ao resetar senha', {
        description: error.message || 'Tente novamente',
      })
    },
  })
}
