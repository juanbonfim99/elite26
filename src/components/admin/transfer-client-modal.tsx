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
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useTransferClient } from '@/hooks/use-admin-subscriptions'
import { useAdminSpecialists } from '@/hooks/use-admin-specialists'
import { useSubscriptions } from '@/hooks/use-subscriptions'
import { Loader2, AlertTriangle } from 'lucide-react'
import type { User } from '@/types'

const transferClientSchema = z.object({
  newSpecialistId: z.string().min(1, 'Especialista é obrigatório'),
})

type TransferClientForm = z.infer<typeof transferClientSchema>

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
  const transferClient = useTransferClient()
  const { data: specialists } = useAdminSpecialists()
  const { data: subscriptions } = useSubscriptions({
    clientId: client?.id,
    status: 'active',
  })

  const {
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
    setValue,
    watch,
  } = useForm<TransferClientForm>({
    resolver: zodResolver(transferClientSchema),
    defaultValues: {
      newSpecialistId: '',
    },
  })

  const onSubmit = async (data: TransferClientForm) => {
    if (!client) return

    try {
      await transferClient.mutateAsync({
        clientId: client.id,
        newSpecialistId: data.newSpecialistId,
      })
      reset()
      onOpenChange(false)
      onSuccess?.()
    } catch (error) {
      console.error('Error transferring client:', error)
    }
  }

  if (!client) return null

  const activeSubscriptions = subscriptions || []
  const currentSpecialistId = activeSubscriptions[0]?.specialist_id

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Transferir Cliente</DialogTitle>
          <DialogDescription>
            Transfira todas as subscriptions ativas do cliente para um novo especialista.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="p-4 bg-muted rounded-lg space-y-2">
            <p className="text-sm font-medium">Cliente</p>
            <p className="text-sm text-muted-foreground">{client.name}</p>
            {activeSubscriptions.length > 0 && (
              <>
                <p className="text-sm font-medium mt-2">Subscriptions Ativas</p>
                <p className="text-sm text-muted-foreground">
                  {activeSubscriptions.length} subscription(s) será(ão) transferida(s)
                </p>
              </>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="newSpecialistId">Novo Especialista *</Label>
            <Select
              value={watch('newSpecialistId')}
              onValueChange={(value) => setValue('newSpecialistId', value)}
              disabled={isSubmitting}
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
            {errors.newSpecialistId && (
              <p className="text-sm text-destructive">
                {errors.newSpecialistId.message}
              </p>
            )}
          </div>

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
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Transferir Cliente
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
