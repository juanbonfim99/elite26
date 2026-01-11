import React, { useState } from 'react'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Avatar } from '@/components/shared/avatar'
import { CallStatusBadge } from './call-status-badge'
import { useUpdateCallNotes } from '@/hooks/use-calls'
import { Loader2, Save, X, Calendar, Clock, User } from 'lucide-react'
import { toast } from 'sonner'
import type { Call } from '@/types'

interface CallNotesModalProps {
  call: Call | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function CallNotesModal({
  call,
  open,
  onOpenChange,
}: CallNotesModalProps) {
  const [notes, setNotes] = useState('')
  const updateNotes = useUpdateCallNotes()

  // Atualizar o estado local quando a call muda
  React.useEffect(() => {
    if (call?.specialist_notes) {
      setNotes(call.specialist_notes)
    } else {
      setNotes('')
    }
  }, [call])

  const handleSave = async () => {
    if (!call) return

    try {
      await updateNotes.mutateAsync({
        callId: call.id,
        specialistNotes: notes,
      })

      toast.success('Notas salvas com sucesso!')
      onOpenChange(false)
    } catch (error) {
      console.error('Erro ao salvar notas:', error)
      toast.error('Erro ao salvar notas. Tente novamente.')
    }
  }

  const handleCancel = () => {
    // Reset para o valor original
    if (call?.specialist_notes) {
      setNotes(call.specialist_notes)
    } else {
      setNotes('')
    }
    onOpenChange(false)
  }

  if (!call) return null

  const client = call.subscription?.client
  const product = call.subscription?.product

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-3">
            <Avatar
              src={client?.avatar_url}
              name={client?.name || call.participant_name}
              size="sm"
            />
            Notas sobre a Call
          </DialogTitle>
          <DialogDescription>
            Adicione observações privadas sobre esta call específica. Estas notas são visíveis apenas para você.
          </DialogDescription>
        </DialogHeader>

        {/* Informações da Call */}
        <div className="bg-muted/50 rounded-lg p-4 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <User className="h-4 w-4 text-muted-foreground" />
              <span className="font-medium">{call.participant_name}</span>
            </div>
            <CallStatusBadge status={call.status} />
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

        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="notes">Observações sobre a Call</Label>
            <Textarea
              id="notes"
              placeholder="Digite suas observações sobre esta call..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={6}
              className="resize-none"
            />
            <p className="text-xs text-muted-foreground">
              {notes.length}/1000 caracteres
            </p>
          </div>
        </div>

        <div className="flex flex-col-reverse sm:flex-row gap-2 pt-4 border-t">
          <Button
            variant="outline"
            onClick={handleCancel}
            disabled={updateNotes.isPending}
            className="flex-1"
          >
            <X className="h-4 w-4 mr-2" />
            Cancelar
          </Button>
          <Button
            onClick={handleSave}
            disabled={updateNotes.isPending}
            className="flex-1"
          >
            {updateNotes.isPending ? (
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            ) : (
              <Save className="h-4 w-4 mr-2" />
            )}
            Salvar
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}