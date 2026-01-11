import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Avatar } from '@/components/shared/avatar'
import { useCompleteCall } from '@/hooks/use-calls'
import { Loader2, CheckCircle, Calendar, Clock } from 'lucide-react'
import { toast } from 'sonner'
import type { Call } from '@/types'

interface CompleteCallModalProps {
  call: Call | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function CompleteCallModal({
  call,
  open,
  onOpenChange,
}: CompleteCallModalProps) {
  const completeCall = useCompleteCall()

  const handleConfirm = async () => {
    if (!call) return

    try {
      await completeCall.mutateAsync({ callId: call.id })
      toast.success('Call marcada como concluída!')
      onOpenChange(false)
    } catch (error: any) {
      console.error('Erro ao marcar call como concluída:', error)
      toast.error(error.message || 'Erro ao marcar call como concluída')
    }
  }

  if (!call) return null

  const client = call.subscription?.client
  const product = call.subscription?.product

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle className="flex items-center gap-2">
            <CheckCircle className="h-5 w-5 text-green-600" />
            Marcar Call como Concluída
          </AlertDialogTitle>
          <AlertDialogDescription className="space-y-3">
            <p>
              Tem certeza que deseja marcar esta call como concluída? Esta ação não pode ser desfeita.
            </p>

            {/* Informações da Call */}
            <div className="bg-muted/50 rounded-lg p-4 space-y-3">
              <div className="flex items-center gap-3">
                <Avatar
                  src={client?.avatar_url}
                  name={client?.name || call.participant_name}
                  size="sm"
                />
                <div>
                  <p className="font-medium">{call.participant_name}</p>
                  <p className="text-sm text-muted-foreground">{client?.name}</p>
                </div>
              </div>

              <div className="flex items-center gap-4 text-sm text-muted-foreground">
                <div className="flex items-center gap-1">
                  <Calendar className="h-4 w-4" />
                  <time>
                    {format(new Date(call.scheduled_at), "d 'de' MMM, yyyy", { locale: ptBR })}
                  </time>
                </div>
                <div className="flex items-center gap-1">
                  <Clock className="h-4 w-4" />
                  <time>
                    {format(new Date(call.scheduled_at), 'HH:mm', { locale: ptBR })}
                  </time>
                </div>
              </div>

              {product && (
                <div className="text-sm">
                  <span className="text-muted-foreground">Produto: </span>
                  <span className="font-medium">{product.name}</span>
                </div>
              )}

              {call.topic && (
                <div className="text-sm">
                  <span className="text-muted-foreground">Assunto: </span>
                  <span className="font-medium">{call.topic}</span>
                </div>
              )}
            </div>
          </AlertDialogDescription>
        </AlertDialogHeader>

        <AlertDialogFooter>
          <AlertDialogCancel disabled={completeCall.isPending}>
            Cancelar
          </AlertDialogCancel>
          <AlertDialogAction
            onClick={handleConfirm}
            disabled={completeCall.isPending}
            className="bg-green-600 hover:bg-green-700"
          >
            {completeCall.isPending ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Marcando...
              </>
            ) : (
              <>
                <CheckCircle className="h-4 w-4 mr-2" />
                Confirmar
              </>
            )}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}