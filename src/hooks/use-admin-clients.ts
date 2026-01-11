import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import type { User } from '@/types'
import { toast } from 'sonner'

interface UseAdminClientsParams {
  search?: string
  productId?: string
  specialistId?: string
}

export function useAdminClients(params?: UseAdminClientsParams) {
  return useQuery({
    queryKey: ['admin', 'clients', params],
    queryFn: async () => {
      let query = supabase
        .from('users')
        .select('*')
        .eq('role', 'client')
        .order('created_at', { ascending: false })

      if (params?.search) {
        query = query.or(`name.ilike.%${params.search}%,email.ilike.%${params.search}%`)
      }

      const { data, error } = await query

      if (error) throw error

      // Buscar subscriptions para cada cliente para filtrar
      if (params?.productId || params?.specialistId) {
        const clientIds = (data as any)?.map((c: any) => c.id) || []
        
        let subscriptionQuery = supabase
          .from('subscriptions')
          .select('client_id')
          .in('client_id', clientIds)
          .eq('status', 'active')

        if (params?.productId) {
          subscriptionQuery = subscriptionQuery.eq('product_id', params.productId)
        }

        if (params?.specialistId) {
          subscriptionQuery = subscriptionQuery.eq('specialist_id', params.specialistId)
        }

        const { data: subscriptions } = await subscriptionQuery
        const filteredClientIds = new Set((subscriptions as any)?.map((s: any) => s.client_id) || [])
        
        return ((data as any) || []).filter((c: any) => filteredClientIds.has(c.id)) as User[]
      }

      return data as User[]
    },
  })
}

interface CreateClientData {
  name: string
  email: string
  password: string
  phone?: string
}

export function useCreateClient() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (data: CreateClientData) => {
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
          phone: data.phone || null,
          role: 'client',
        } as any)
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
      queryClient.invalidateQueries({ queryKey: ['admin', 'clients'] })
      toast.success('Cliente criado com sucesso!')
    },
    onError: (error: any) => {
      console.error('Error creating client:', error)
      toast.error('Erro ao criar cliente', {
        description: error.message || 'Tente novamente',
      })
    },
  })
}

interface UpdateClientData {
  id: string
  name?: string
  phone?: string
}

export function useUpdateClient() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (data: UpdateClientData) => {
      const updatePayload: Record<string, unknown> = {}
      if (data.name !== undefined) updatePayload.name = data.name
      if (data.phone !== undefined) updatePayload.phone = data.phone

      const { data: updated, error } = await supabase
        .from('users')
        // @ts-expect-error - Supabase type inference issue with update method
        .update(updatePayload)
        .eq('id', data.id)
        .select()
        .single()

      if (error) throw error
      return updated as User
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'clients'] })
      toast.success('Cliente atualizado com sucesso!')
    },
    onError: (error: any) => {
      console.error('Error updating client:', error)
      toast.error('Erro ao atualizar cliente', {
        description: error.message || 'Tente novamente',
      })
    },
  })
}

export function useResetClientPassword() {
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
