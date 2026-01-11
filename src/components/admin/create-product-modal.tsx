import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useCreateProduct } from '@/hooks/use-admin-products'
import { Loader2 } from 'lucide-react'
import { Controller } from 'react-hook-form'

const createProductSchema = z.object({
  name: z.string().min(3, 'Nome deve ter no mínimo 3 caracteres'),
  type: z.enum(['individual', 'business'], {
    required_error: 'Selecione o tipo do produto',
  }),
  total_calls: z.number().min(1, 'Total de calls deve ser maior que 0'),
  description: z.string().optional(),
  days_between_calls: z.number().min(1, 'Dias entre calls deve ser maior que 0'),
  is_active: z.boolean().default(true),
})

type CreateProductForm = z.infer<typeof createProductSchema>

interface CreateProductModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess?: () => void
}

export function CreateProductModal({
  open,
  onOpenChange,
  onSuccess,
}: CreateProductModalProps) {
  const createProduct = useCreateProduct()

  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<CreateProductForm>({
    resolver: zodResolver(createProductSchema),
    defaultValues: {
      name: '',
      type: undefined,
      total_calls: 1,
      description: '',
      days_between_calls: 7,
      is_active: true,
    },
  })

  const onSubmit = async (data: CreateProductForm) => {
    try {
      await createProduct.mutateAsync({
        name: data.name,
        type: data.type,
        total_calls: data.total_calls,
        description: data.description || undefined,
        days_between_calls: data.days_between_calls,
        is_active: data.is_active,
      })
      reset()
      onOpenChange(false)
      onSuccess?.()
    } catch (error) {
      console.error('Error creating product:', error)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Criar Produto</DialogTitle>
          <DialogDescription>
            Preencha os dados para criar um novo produto no sistema.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Nome do Produto *</Label>
            <Input
              id="name"
              {...register('name')}
              placeholder="Ex: Elite, Scale, Labs"
              disabled={isSubmitting}
            />
            {errors.name && (
              <p className="text-sm text-destructive">{errors.name.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="type">Tipo *</Label>
            <Controller
              name="type"
              control={control}
              render={({ field }) => (
                <Select onValueChange={field.onChange} value={field.value}>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione o tipo" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="individual">Individual</SelectItem>
                    <SelectItem value="business">Empresarial</SelectItem>
                  </SelectContent>
                </Select>
              )}
            />
            {errors.type && (
              <p className="text-sm text-destructive">{errors.type.message}</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="total_calls">Total de Calls *</Label>
              <Input
                id="total_calls"
                type="number"
                min="1"
                {...register('total_calls', { valueAsNumber: true })}
                disabled={isSubmitting}
              />
              {errors.total_calls && (
                <p className="text-sm text-destructive">{errors.total_calls.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="days_between_calls">Dias entre Calls *</Label>
              <Input
                id="days_between_calls"
                type="number"
                min="1"
                {...register('days_between_calls', { valueAsNumber: true })}
                disabled={isSubmitting}
              />
              {errors.days_between_calls && (
                <p className="text-sm text-destructive">{errors.days_between_calls.message}</p>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Descrição</Label>
            <Textarea
              id="description"
              {...register('description')}
              placeholder="Ex: WhatsApp + 2 calls individuais"
              disabled={isSubmitting}
              rows={3}
            />
            {errors.description && (
              <p className="text-sm text-destructive">{errors.description.message}</p>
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
              Criar Produto
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
