import { useState } from 'react'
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
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { useSuspendSpecialist } from '@/hooks/use-suspend-specialist'
import { useAdminSpecialists } from '@/hooks/use-admin-specialists'
import { Loader2, AlertTriangle } from 'lucide-react'
import type { User } from '@/types'

interface SuspendSpecialistModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  specialist: User | null
  onSuccess?: () => void
}

export function SuspendSpecialistModal({
  open,
  onOpenChange,
  specialist,
  onSuccess,
}: SuspendSpecialistModalProps) {
  const suspendSpecialist = useSuspendSpecialist()
  const { data: specialists } = useAdminSpecialists()
  const [transferOption, setTransferOption] = useState<'transfer' | 'leave'>('transfer')
  const [newSpecialistId, setNewSpecialistId] = useState<string>('')

  if (!specialist) return null

  const handleSubmit = async () => {
    try {
      await suspendSpecialist.mutateAsync({
        specialistId: specialist.id,
        newSpecialistId: transferOption === 'transfer' ? newSpecialistId : undefined,
        transferClients: transferOption === 'transfer',
      })
      onOpenChange(false)
      onSuccess?.()
    } catch (error) {
      console.error('Error suspending specialist:', error)
    }
  }

  const availableSpecialists = specialists?.filter(
    (s) =>
      s.id !== specialist.id &&
      (s.status === 'available' || s.status === 'temporarily_unavailable')
  ) || []

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Suspender Especialista</DialogTitle>
          <DialogDescription>
            Suspender {specialist.name}. Todas as calls futuras serão canceladas.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="flex items-start gap-2 p-3 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg">
            <AlertTriangle className="h-4 w-4 text-yellow-600 dark:text-yellow-400 mt-0.5 flex-shrink-0" />
            <p className="text-sm text-yellow-800 dark:text-yellow-200">
              Todas as calls futuras deste especialista serão canceladas e as calls restantes serão devolvidas aos clientes.
            </p>
          </div>

          <div className="space-y-2">
            <Label>O que fazer com os clientes deste especialista?</Label>
            <RadioGroup value={transferOption} onValueChange={(v) => setTransferOption(v as any)}>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="transfer" id="transfer" />
                <Label htmlFor="transfer" className="font-normal cursor-pointer">
                  Transferir todos para outro especialista
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="leave" id="leave" />
                <Label htmlFor="leave" className="font-normal cursor-pointer">
                  Manter com o mesmo especialista
                </Label>
              </div>
            </RadioGroup>
            {transferOption === 'leave' && (
              <p className="text-xs text-muted-foreground ml-6">
                Os clientes permanecerão vinculados a este especialista suspenso até que sejam transferidos manualmente.
              </p>
            )}
            {transferOption === 'transfer' && (
              <p className="text-xs text-muted-foreground ml-6">
                Todas as assinaturas ativas serão transferidas para o novo especialista selecionado.
              </p>
            )}
          </div>

          {transferOption === 'transfer' && (
            <div className="space-y-2">
              <Label htmlFor="newSpecialistId">Novo Especialista *</Label>
              <Select value={newSpecialistId} onValueChange={setNewSpecialistId}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione um especialista" />
                </SelectTrigger>
                <SelectContent>
                  {availableSpecialists.map((s) => (
                    <SelectItem key={s.id} value={s.id}>
                      {s.name} ({s.email})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={suspendSpecialist.isPending}
            >
              Cancelar
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={suspendSpecialist.isPending || (transferOption === 'transfer' && !newSpecialistId)}
              variant="destructive"
            >
              {suspendSpecialist.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Suspender Especialista
            </Button>
          </DialogFooter>
        </div>
      </DialogContent>
    </Dialog>
  )
}
