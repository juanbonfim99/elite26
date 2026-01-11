import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import type { Product } from '@/types'
import { toast } from 'sonner'

export function useAdminProducts() {
  return useQuery({
    queryKey: ['admin', 'products'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .order('created_at', { ascending: false })

      if (error) throw error
      return data as Product[]
    },
  })
}

interface CreateProductData {
  name: string
  type: 'individual' | 'business'
  total_calls: number
  description?: string
  days_between_calls: number
  is_active?: boolean
}

export function useCreateProduct() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (data: CreateProductData) => {
      const { data: productData, error } = await supabase
        .from('products')
        .insert({
          name: data.name,
          type: data.type,
          total_calls: data.total_calls,
          description: data.description || null,
          days_between_calls: data.days_between_calls,
          is_active: data.is_active !== undefined ? data.is_active : true,
        } as any)
        .select()
        .single()

      if (error) throw error
      return productData as Product
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'products'] })
      toast.success('Produto criado com sucesso!')
    },
    onError: (error: any) => {
      console.error('Error creating product:', error)
      toast.error('Erro ao criar produto', {
        description: error.message || 'Tente novamente',
      })
    },
  })
}

interface UpdateProductData {
  id: string
  name?: string
  type?: 'individual' | 'business'
  total_calls?: number
  description?: string
  days_between_calls?: number
  is_active?: boolean
}

export function useUpdateProduct() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (data: UpdateProductData) => {
      const updateData: Record<string, unknown> = {}
      if (data.name !== undefined) updateData.name = data.name
      if (data.type !== undefined) updateData.type = data.type
      if (data.total_calls !== undefined) updateData.total_calls = data.total_calls
      if (data.description !== undefined) updateData.description = data.description || null
      if (data.days_between_calls !== undefined) updateData.days_between_calls = data.days_between_calls
      if (data.is_active !== undefined) updateData.is_active = data.is_active

      if (Object.keys(updateData).length === 0) {
        throw new Error('Nenhum campo para atualizar')
      }

      const { data: updated, error } = await supabase
        .from('products')
        // @ts-expect-error - Supabase type inference issue with update method
        .update(updateData)
        .eq('id', data.id)
        .select()
        .single()

      if (error) throw error
      if (!updated) throw new Error('Produto não encontrado após atualização')
      return updated as Product
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'products'] })
      toast.success('Produto atualizado com sucesso!')
    },
    onError: (error: any) => {
      console.error('Error updating product:', error)
      toast.error('Erro ao atualizar produto', {
        description: error.message || 'Tente novamente',
      })
    },
  })
}
