import React, { useState } from 'react'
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
import { useUpdateSubscriptionNotes } from '@/hooks/use-subscriptions'
import { Loader2, Save, X } from 'lucide-react'
import { toast } from 'sonner'
import type { Subscription } from '@/types'

interface ClientNotesModalProps {
  subscription: Subscription | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function ClientNotesModal({
  subscription,
  open,
  onOpenChange,
}: ClientNotesModalProps) {
  const [notes, setNotes] = useState('')
  const updateNotes = useUpdateSubscriptionNotes()

  // Atualizar o estado local quando a subscription muda
  React.useEffect(() => {
    if (subscription?.specialist_notes) {
      setNotes(subscription.specialist_notes)
    } else {
      setNotes('')
    }
  }, [subscription])

  const handleSave = async () => {
    if (!subscription) return

    try {
      await updateNotes.mutateAsync({
        subscriptionId: subscription.id,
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
    if (subscription?.specialist_notes) {
      setNotes(subscription.specialist_notes)
    } else {
      setNotes('')
    }
    onOpenChange(false)
  }

  if (!subscription) return null

  const client = subscription.client

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-3">
            <Avatar
              src={client?.avatar_url}
              name={client?.name || 'Cliente'}
              size="sm"
            />
            Notas sobre {client?.name}
          </DialogTitle>
          <DialogDescription>
            Adicione observações privadas sobre este cliente. Estas notas são visíveis apenas para você.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="notes">Observações</Label>
            <Textarea
              id="notes"
              placeholder="Digite suas observações sobre o cliente..."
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