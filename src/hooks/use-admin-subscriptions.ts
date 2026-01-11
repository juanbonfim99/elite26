import { useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import { toast } from 'sonner'
import type { Subscription } from '@/types'

interface CreateSubscriptionData {
  clientId: string
  productId: string
  specialistId: string
}

export function useCreateSubscription() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (data: CreateSubscriptionData) => {
      // Buscar produto para obter total_calls
      const { data: product, error: productError } = await supabase
        .from('products')
        .select('total_calls')
        .eq('id', data.productId)
        .single()

      if (productError) throw productError
      if (!product) throw new Error('Produto não encontrado')

      // Criar subscription
      const { data: subscription, error } = await supabase
        .from('subscriptions')
        .insert({
          client_id: data.clientId,
          product_id: data.productId,
          specialist_id: data.specialistId,
          total_calls: (product as any).total_calls,
          remaining_calls: (product as any).total_calls,
          status: 'active',
          start_date: new Date().toISOString().split('T')[0],
        } as any)
        .select(`
          *,
          client:client_id(id, name, email),
          product:product_id(id, name, type, total_calls),
          specialist:specialist_id(id, name, email)
        `)
        .single()

      if (error) throw error
      return subscription as Subscription
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['subscriptions'] })
      queryClient.invalidateQueries({ queryKey: ['admin', 'clients'] })
      toast.success('Subscription criada com sucesso!')
    },
    onError: (error: any) => {
      console.error('Error creating subscription:', error)
      toast.error('Erro ao criar subscription', {
        description: error.message || 'Tente novamente',
      })
    },
  })
}

interface AddCallsData {
  subscriptionId: string
  additionalCalls: number
}

export function useAddCalls() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (data: AddCallsData) => {
      // Buscar subscription atual
      const { data: subscription, error: fetchError } = await supabase
        .from('subscriptions')
        .select('total_calls, remaining_calls')
        .eq('id', data.subscriptionId)
        .single()

      if (fetchError) throw fetchError
      if (!subscription) throw new Error('Subscription não encontrada')

      const subData = subscription as any

      // Atualizar com calls adicionais
      const updatePayload: Record<string, unknown> = {
        total_calls: subData.total_calls + data.additionalCalls,
        remaining_calls: subData.remaining_calls + data.additionalCalls,
      }
      const { data: updated, error } = await supabase
        .from('subscriptions')
        // @ts-expect-error - Supabase type inference issue with update method
        .update(updatePayload)
        .eq('id', data.subscriptionId)
        .select()
        .single()

      if (error) throw error
      return updated as Subscription
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['subscriptions'] })
      queryClient.invalidateQueries({ queryKey: ['admin', 'clients'] })
      toast.success('Calls adicionadas com sucesso!')
    },
    onError: (error: any) => {
      console.error('Error adding calls:', error)
      toast.error('Erro ao adicionar calls', {
        description: error.message || 'Tente novamente',
      })
    },
  })
}

interface TransferSubscriptionData {
  subscriptionId: string
  newSpecialistId: string
}

export function useTransferSubscription() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (data: TransferSubscriptionData) => {
      // Atualizar apenas a subscription específica
      const { error } = await supabase
        .from('subscriptions')
        // @ts-expect-error - Supabase type inference issue with update method
        .update({ specialist_id: data.newSpecialistId } as Record<string, unknown>)
        .eq('id', data.subscriptionId)
        .eq('status', 'active')

      if (error) throw error

      return { success: true }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['subscriptions'] })
      queryClient.invalidateQueries({ queryKey: ['admin', 'clients'] })
      toast.success('Subscription transferida com sucesso!')
    },
    onError: (error: any) => {
      console.error('Error transferring subscription:', error)
      toast.error('Erro ao transferir subscription', {
        description: error.message || 'Tente novamente',
      })
    },
  })
}

// Mantido para compatibilidade (deprecated)
interface TransferClientData {
  clientId: string
  newSpecialistId: string
}

export function useTransferClient() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (data: TransferClientData) => {
      // Atualizar todas as subscriptions ativas do cliente
      const { error } = await supabase
        .from('subscriptions')
        // @ts-expect-error - Supabase type inference issue with update method
        .update({ specialist_id: data.newSpecialistId } as Record<string, unknown>)
        .eq('client_id', data.clientId)
        .eq('status', 'active')

      if (error) throw error

      return { success: true }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['subscriptions'] })
      queryClient.invalidateQueries({ queryKey: ['admin', 'clients'] })
      toast.success('Cliente transferido com sucesso!')
    },
    onError: (error: any) => {
      console.error('Error transferring client:', error)
      toast.error('Erro ao transferir cliente', {
        description: error.message || 'Tente novamente',
      })
    },
  })
}
