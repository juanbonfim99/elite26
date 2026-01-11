import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import { useQuery } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useCreateSubscription } from '@/hooks/use-admin-subscriptions'
import { useAdminClients } from '@/hooks/use-admin-clients'
import { useAdminSpecialists } from '@/hooks/use-admin-specialists'
import { Loader2 } from 'lucide-react'
import type { Product } from '@/types'
// import type { User } from '@/types' // Não usado

const createSubscriptionSchema = z.object({
  clientId: z.string().min(1, 'Cliente é obrigatório'),
  productId: z.string().min(1, 'Produto é obrigatório'),
  specialistId: z.string().min(1, 'Especialista é obrigatório'),
})

type CreateSubscriptionForm = z.infer<typeof createSubscriptionSchema>

interface CreateSubscriptionModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  clientId?: string
  onSuccess?: () => void
}

export function CreateSubscriptionModal({
  open,
  onOpenChange,
  clientId,
  onSuccess,
}: CreateSubscriptionModalProps) {
  const createSubscription = useCreateSubscription()
  const { data: clients } = useAdminClients()
  const { data: specialists } = useAdminSpecialists()

  // Buscar produtos
  const { data: products } = useQuery({
    queryKey: ['products'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .eq('is_active', true)
        .order('name')

      if (error) throw error
      return data as Product[]
    },
  })

  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)

  const {
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
    setValue,
    watch,
  } = useForm<CreateSubscriptionForm>({
    resolver: zodResolver(createSubscriptionSchema),
    defaultValues: {
      clientId: clientId || '',
      productId: '',
      specialistId: '',
    },
  })

  const watchedProductId = watch('productId')
  const watchedClientId = watch('clientId')
  const watchedSpecialistId = watch('specialistId')

  // Resetar formulário quando o modal abre/fecha
  useEffect(() => {
    if (open) {
      reset({
        clientId: clientId || '',
        productId: '',
        specialistId: '',
      })
      setSelectedProduct(null)
    }
  }, [open, clientId, reset])

  useEffect(() => {
    if (watchedProductId && products) {
      const product = products.find((p) => p.id === watchedProductId)
      setSelectedProduct(product || null)
    } else {
      setSelectedProduct(null)
    }
  }, [watchedProductId, products])

  const onSubmit = async (data: CreateSubscriptionForm) => {
    try {
      await createSubscription.mutateAsync({
        clientId: data.clientId,
        productId: data.productId,
        specialistId: data.specialistId,
      })
      reset()
      setSelectedProduct(null)
      onOpenChange(false)
      onSuccess?.()
    } catch (error) {
      console.error('Error creating subscription:', error)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Criar Subscription</DialogTitle>
          <DialogDescription>
            Crie uma nova assinatura para o cliente selecionado.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="clientId">Cliente *</Label>
            <Select
              value={watchedClientId || undefined}
              onValueChange={(value) => setValue('clientId', value, { shouldValidate: true })}
              disabled={!!clientId || isSubmitting}
            >
              <SelectTrigger>
                <SelectValue placeholder="Selecione um cliente" />
              </SelectTrigger>
              <SelectContent>
                {clients?.map((client) => (
                  <SelectItem key={client.id} value={client.id}>
                    {client.name} ({client.email})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.clientId && (
              <p className="text-sm text-destructive">{errors.clientId.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="productId">Produto *</Label>
            <Select
              value={watchedProductId || undefined}
              onValueChange={(value) => setValue('productId', value, { shouldValidate: true })}
              disabled={isSubmitting}
            >
              <SelectTrigger>
                <SelectValue placeholder="Selecione um produto" />
              </SelectTrigger>
              <SelectContent>
                {products?.map((product) => (
                  <SelectItem key={product.id} value={product.id}>
                    {product.name} - {product.total_calls} calls
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.productId && (
              <p className="text-sm text-destructive">{errors.productId.message}</p>
            )}
            {selectedProduct && (
              <p className="text-sm text-muted-foreground">
                Total de calls: {selectedProduct.total_calls}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="specialistId">Especialista *</Label>
            <Select
              value={watchedSpecialistId || undefined}
              onValueChange={(value) => setValue('specialistId', value, { shouldValidate: true })}
              disabled={isSubmitting}
            >
              <SelectTrigger>
                <SelectValue placeholder="Selecione um especialista" />
              </SelectTrigger>
              <SelectContent>
                {specialists
                  ?.filter((s) => s.status === 'available' || s.status === 'temporarily_unavailable')
                  .map((specialist) => (
                    <SelectItem key={specialist.id} value={specialist.id}>
                      {specialist.name} ({specialist.email})
                    </SelectItem>
                  ))}
              </SelectContent>
            </Select>
            {errors.specialistId && (
              <p className="text-sm text-destructive">{errors.specialistId.message}</p>
            )}
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isSubmitting}
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Criar Subscription
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
