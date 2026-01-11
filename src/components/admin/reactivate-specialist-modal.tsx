import { Loader2 } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { useReactivateSpecialist } from '@/hooks/use-reactivate-specialist'
import type { User } from '@/types'

interface ReactivateSpecialistModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  specialist: User | null
  onSuccess?: () => void
}

export function ReactivateSpecialistModal({
  open,
  onOpenChange,
  specialist,
  onSuccess,
}: ReactivateSpecialistModalProps) {
  const reactivateSpecialist = useReactivateSpecialist()

  const handleConfirm = async () => {
    if (!specialist) return

    try {
      await reactivateSpecialist.mutateAsync({
        specialistId: specialist.id,
      })
      onOpenChange(false)
      onSuccess?.()
    } catch (error) {
      console.error('Error reactivating specialist:', error)
    }
  }

  if (!specialist) return null

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Reativar Especialista</DialogTitle>
          <DialogDescription>
            Tem certeza que deseja reativar {specialist.name}? O especialista voltará a estar disponível para receber calls.
          </DialogDescription>
        </DialogHeader>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={reactivateSpecialist.isPending}
          >
            Cancelar
          </Button>
          <Button
            onClick={handleConfirm}
            disabled={reactivateSpecialist.isPending}
          >
            {reactivateSpecialist.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Reativar Especialista
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
