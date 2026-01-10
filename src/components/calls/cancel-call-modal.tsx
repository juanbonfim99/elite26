import { useState } from 'react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { AlertCircle, Loader2 } from 'lucide-react'
import { useCancelCall } from '@/hooks/use-calls'
import { toast } from 'sonner'
import type { Call } from '@/types'

interface CancelCallModalProps {
  call: Call | null
  open: boolean
  onOpenChange: (open: boolean) => void
  cancelledBy: 'client' | 'specialist'
}

export function CancelCallModal({ call, open, onOpenChange, cancelledBy }: CancelCallModalProps) {
  const [reason, setReason] = useState('')
  const cancelCall = useCancelCall()

  const handleCancel = async () => {
    if (!call) return

    try {
      await cancelCall.mutateAsync({
        callId: call.id,
        specialistId: call.specialist_id,
        googleEventId: call.google_event_id,
        cancellationReason: reason.trim() || undefined,
        cancelledBy,
      })

      toast.success('Call cancelada com sucesso', {
        description: 'O agendamento foi cancelado e removido do calendário',
      })

      onOpenChange(false)
      setReason('')
    } catch (error: any) {
      console.error('❌ Erro ao cancelar call:', error)
      toast.error('Erro ao cancelar call', {
        description: error?.message || 'Tente novamente em alguns instantes',
      })
    }
  }

  if (!call) return null

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <AlertCircle className="h-5 w-5 text-red-600" />
            Cancelar Agendamento
          </DialogTitle>
          <DialogDescription>
            Tem certeza que deseja cancelar esta call? Esta ação não pode ser desfeita.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Info da Call */}
          <div className="rounded-lg border bg-muted/30 p-4 space-y-2">
            <p className="text-sm font-medium">
              {new Date(call.scheduled_at).toLocaleDateString('pt-BR', {
                weekday: 'long',
                day: '2-digit',
                month: 'long',
                year: 'numeric',
              })}
            </p>
            <p className="text-sm text-muted-foreground">
              {new Date(call.scheduled_at).toLocaleTimeString('pt-BR', {
                hour: '2-digit',
                minute: '2-digit',
              })} - Horário de Brasília
            </p>
            <p className="text-xs text-muted-foreground">
              Participante: {call.participant_name}
            </p>
          </div>

          {/* Motivo (opcional) */}
          <div className="space-y-2">
            <Label htmlFor="reason">
              Motivo do cancelamento <span className="text-muted-foreground">(opcional)</span>
            </Label>
            <Textarea
              id="reason"
              placeholder="Ex: Conflito de agenda, imprevisto, etc."
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              maxLength={500}
              rows={3}
            />
            <p className="text-xs text-muted-foreground text-right">
              {reason.length}/500 caracteres
            </p>
          </div>

          {/* Warning */}
          <div className="rounded-lg border-2 border-yellow-200 bg-yellow-50 dark:border-yellow-900 dark:bg-yellow-950/30 p-3">
            <p className="text-sm text-yellow-900 dark:text-yellow-100">
              ⚠️ Ao cancelar, a call será removida do Google Calendar e você poderá reagendar outra.
            </p>
          </div>
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={cancelCall.isPending}
          >
            Voltar
          </Button>
          <Button
            variant="destructive"
            onClick={handleCancel}
            disabled={cancelCall.isPending}
          >
            {cancelCall.isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Cancelando...
              </>
            ) : (
              'Confirmar Cancelamento'
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
