import { useForm, Controller } from 'react-hook-form'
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
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useTransferSubscription } from '@/hooks/use-admin-subscriptions'
import { useAdminSpecialists } from '@/hooks/use-admin-specialists'
import { useSubscriptions } from '@/hooks/use-subscriptions'
import { Loader2, AlertTriangle } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import type { User } from '@/types'

const transferSubscriptionSchema = z.object({
  subscriptionId: z.string().min(1, 'Subscription é obrigatória'),
  newSpecialistId: z.string().min(1, 'Especialista é obrigatório'),
})

type TransferSubscriptionForm = z.infer<typeof transferSubscriptionSchema>

interface TransferClientModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  client: User | null
  onSuccess?: () => void
}

export function TransferClientModal({
  open,
  onOpenChange,
  client,
  onSuccess,
}: TransferClientModalProps) {
  const transferSubscription = useTransferSubscription()
  const { data: specialists } = useAdminSpecialists()
  const { data: subscriptions } = useSubscriptions({
    clientId: client?.id,
    status: 'active',
  })

  const {
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
    reset,
    watch,
  } = useForm<TransferSubscriptionForm>({
    resolver: zodResolver(transferSubscriptionSchema),
    defaultValues: {
      subscriptionId: '',
      newSpecialistId: '',
    },
  })

  const selectedSubscriptionId = watch('subscriptionId')
  const selectedSubscription = subscriptions?.find(s => s.id === selectedSubscriptionId)
  const currentSpecialistId = selectedSubscription?.specialist_id

  const onSubmit = async (data: TransferSubscriptionForm) => {
    if (!client) return

    try {
      await transferSubscription.mutateAsync({
        subscriptionId: data.subscriptionId,
        newSpecialistId: data.newSpecialistId,
      })
      reset()
      onOpenChange(false)
      onSuccess?.()
    } catch (error) {
      console.error('Error transferring subscription:', error)
    }
  }

  if (!client) return null

  const activeSubscriptions = subscriptions || []

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>Transferir Especialista</DialogTitle>
          <DialogDescription>
            Selecione a subscription específica e o novo especialista para transferir.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="p-4 bg-muted rounded-lg space-y-2">
            <p className="text-sm font-medium">Cliente</p>
            <p className="text-sm text-muted-foreground">{client.name}</p>
          </div>

          {activeSubscriptions.length === 0 ? (
            <div className="p-4 border rounded-lg text-center text-muted-foreground">
              Este cliente não possui subscriptions ativas.
            </div>
          ) : (
            <>
              <div className="space-y-2">
                <Label htmlFor="subscriptionId">Subscription *</Label>
                <Controller
                  name="subscriptionId"
                  control={control}
                  render={({ field }) => (
                    <Select
                      onValueChange={field.onChange}
                      value={field.value}
                      disabled={isSubmitting}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione a subscription" />
                      </SelectTrigger>
                      <SelectContent>
                        {activeSubscriptions.map((subscription) => (
                          <SelectItem key={subscription.id} value={subscription.id}>
                            {subscription.product?.name || 'Produto'} - {subscription.specialist?.name || 'Especialista'} ({subscription.remaining_calls}/{subscription.total_calls} calls)
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
                {errors.subscriptionId && (
                  <p className="text-sm text-destructive">
                    {errors.subscriptionId.message}
                  </p>
                )}
              </div>

              {selectedSubscription && (
                <Card>
                  <CardContent className="p-4">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">Produto:</span>
                        <span className="text-sm">{selectedSubscription.product?.name}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">Especialista Atual:</span>
                        <span className="text-sm">{selectedSubscription.specialist?.name}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">Calls Restantes:</span>
                        <Badge variant="secondary">
                          {selectedSubscription.remaining_calls} de {selectedSubscription.total_calls}
                        </Badge>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}

              <div className="space-y-2">
                <Label htmlFor="newSpecialistId">Novo Especialista *</Label>
                <Controller
                  name="newSpecialistId"
                  control={control}
                  render={({ field }) => (
                    <Select
                      onValueChange={field.onChange}
                      value={field.value}
                      disabled={isSubmitting || !selectedSubscriptionId}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione um especialista" />
                      </SelectTrigger>
                      <SelectContent>
                        {specialists
                          ?.filter(
                            (s) =>
                              s.status === 'available' ||
                              s.status === 'temporarily_unavailable'
                          )
                          .filter((s) => s.id !== currentSpecialistId)
                          .map((specialist) => (
                            <SelectItem key={specialist.id} value={specialist.id}>
                              {specialist.name} ({specialist.email})
                            </SelectItem>
                          ))}
                      </SelectContent>
                    </Select>
                  )}
                />
                {errors.newSpecialistId && (
                  <p className="text-sm text-destructive">
                    {errors.newSpecialistId.message}
                  </p>
                )}
              </div>
            </>
          )}

          <div className="flex items-start gap-2 p-3 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg">
            <AlertTriangle className="h-4 w-4 text-yellow-600 dark:text-yellow-400 mt-0.5 flex-shrink-0" />
            <p className="text-sm text-yellow-800 dark:text-yellow-200">
              As calls futuras serão agendadas com o novo especialista. Calls já agendadas não serão afetadas.
            </p>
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
            <Button type="submit" disabled={isSubmitting || activeSubscriptions.length === 0}>
              {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Transferir Subscription
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
