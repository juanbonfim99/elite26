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
import { useAddCalls } from '@/hooks/use-admin-subscriptions'
import { Loader2 } from 'lucide-react'
import type { Subscription } from '@/types'

const addCallsSchema = z.object({
  additionalCalls: z
    .number()
    .min(1, 'Deve adicionar pelo menos 1 call')
    .max(100, 'Máximo de 100 calls por vez'),
})

type AddCallsForm = z.infer<typeof addCallsSchema>

interface AddCallsModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  subscription: Subscription | null
  onSuccess?: () => void
}

export function AddCallsModal({
  open,
  onOpenChange,
  subscription,
  onSuccess,
}: AddCallsModalProps) {
  const addCalls = useAddCalls()

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<AddCallsForm>({
    resolver: zodResolver(addCallsSchema),
    defaultValues: {
      additionalCalls: 1,
    },
  })

  const onSubmit = async (data: AddCallsForm) => {
    if (!subscription) return

    try {
      await addCalls.mutateAsync({
        subscriptionId: subscription.id,
        additionalCalls: data.additionalCalls,
      })
      reset()
      onOpenChange(false)
      onSuccess?.()
    } catch (error) {
      console.error('Error adding calls:', error)
    }
  }

  if (!subscription) return null

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Adicionar Calls Extras</DialogTitle>
          <DialogDescription>
            Adicione calls extras à subscription do cliente.
          </DialogDescription>
        </DialogHeader>

        <div className="py-4 space-y-4">
          <div className="p-4 bg-muted rounded-lg">
            <p className="text-sm font-medium">Subscription Atual</p>
            <p className="text-sm text-muted-foreground">
              {subscription.product?.name || 'Produto'} - {subscription.remaining_calls} de{' '}
              {subscription.total_calls} calls restantes
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="additionalCalls">Quantidade de Calls *</Label>
              <Input
                id="additionalCalls"
                type="number"
                min="1"
                max="100"
                {...register('additionalCalls', { valueAsNumber: true })}
                placeholder="1"
                disabled={isSubmitting}
              />
              {errors.additionalCalls && (
                <p className="text-sm text-destructive">
                  {errors.additionalCalls.message}
                </p>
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
                Adicionar Calls
              </Button>
            </DialogFooter>
          </form>
        </div>
      </DialogContent>
    </Dialog>
  )
}
