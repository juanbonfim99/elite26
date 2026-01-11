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
import { useTransferCall } from '@/hooks/use-transfer-call'
import { useAdminSpecialists } from '@/hooks/use-admin-specialists'
import { Loader2, AlertTriangle } from 'lucide-react'
import type { Call } from '@/types'

const transferCallSchema = z.object({
  newSpecialistId: z.string().min(1, 'Especialista é obrigatório'),
})

type TransferCallForm = z.infer<typeof transferCallSchema>

interface TransferCallModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  call: Call | null
  onSuccess?: () => void
}

export function TransferCallModal({
  open,
  onOpenChange,
  call,
  onSuccess,
}: TransferCallModalProps) {
  const transferCall = useTransferCall()
  const { data: specialists } = useAdminSpecialists()

  const {
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
    setValue,
    watch,
  } = useForm<TransferCallForm>({
    resolver: zodResolver(transferCallSchema),
    defaultValues: {
      newSpecialistId: '',
    },
  })

  if (!call || !call.specialist) return null

  const onSubmit = async (data: TransferCallForm) => {
    try {
      await transferCall.mutateAsync({
        callId: call.id,
        oldSpecialistId: call.specialist_id,
        oldGoogleEventId: call.google_event_id,
        newSpecialistId: data.newSpecialistId,
        scheduledAt: call.scheduled_at,
        participantName: call.participant_name,
        participantEmail: call.participant_email,
        topic: call.topic,
      })
      reset()
      onOpenChange(false)
      onSuccess?.()
    } catch (error) {
      console.error('Error transferring call:', error)
    }
  }

  const availableSpecialists = specialists?.filter(
    (s) =>
      s.id !== call.specialist_id &&
      (s.status === 'available' || s.status === 'temporarily_unavailable')
  ) || []

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Transferir Call</DialogTitle>
          <DialogDescription>
            Transfira esta call para outro especialista. O evento será removido do calendário antigo e criado no novo.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="p-4 bg-muted rounded-lg space-y-2">
            <p className="text-sm font-medium">Call Atual</p>
            <p className="text-sm text-muted-foreground">
              Especialista: {call.specialist.name}
            </p>
            <p className="text-sm text-muted-foreground">
              Participante: {call.participant_name}
            </p>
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
                {availableSpecialists.map((specialist) => (
                  <SelectItem key={specialist.id} value={specialist.id}>
                    {specialist.name} ({specialist.email})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.newSpecialistId && (
              <p className="text-sm text-destructive">{errors.newSpecialistId.message}</p>
            )}
          </div>

          <div className="flex items-start gap-2 p-3 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg">
            <AlertTriangle className="h-4 w-4 text-yellow-600 dark:text-yellow-400 mt-0.5 flex-shrink-0" />
            <p className="text-sm text-yellow-800 dark:text-yellow-200">
              O evento será removido do Google Calendar do especialista atual e criado no calendário do novo especialista.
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
              Transferir Call
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
