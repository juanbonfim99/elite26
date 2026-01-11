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
import { useSetSubstitutes } from '@/hooks/use-substitutes'
import { useAdminSpecialists } from '@/hooks/use-admin-specialists'
import { Loader2, AlertTriangle, X } from 'lucide-react'
import type { User } from '@/types'

interface UnavailableSpecialistModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  specialist: User | null
  onSuccess?: () => void
}

export function UnavailableSpecialistModal({
  open,
  onOpenChange,
  specialist,
  onSuccess,
}: UnavailableSpecialistModalProps) {
  const setSubstitutes = useSetSubstitutes()
  const { data: specialists } = useAdminSpecialists()
  const [substitutes, setSubstitutesState] = useState<
    Array<{ id: string; priority: number }>
  >([])

  if (!specialist) return null

  const availableSpecialists = specialists?.filter(
    (s) =>
      s.id !== specialist.id &&
      s.status === 'available'
  ) || []

  const addSubstitute = () => {
    if (substitutes.length >= 3) return
    setSubstitutesState([...substitutes, { id: '', priority: substitutes.length + 1 }])
  }

  const removeSubstitute = (index: number) => {
    setSubstitutesState(substitutes.filter((_, i) => i !== index).map((sub, i) => ({
      ...sub,
      priority: i + 1,
    })))
  }

  const updateSubstitute = (index: number, substituteId: string) => {
    const updated = [...substitutes]
    updated[index] = { ...updated[index], id: substituteId }
    setSubstitutesState(updated)
  }

  const handleSubmit = async () => {
    try {
      await setSubstitutes.mutateAsync({
        specialistId: specialist.id,
        substitutes: substitutes
          .filter((s) => s.id)
          .map((s) => ({
            substituteId: s.id,
            priority: s.priority,
          })),
      })
      setSubstitutesState([])
      onOpenChange(false)
      onSuccess?.()
    } catch (error) {
      console.error('Error setting unavailable:', error)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>Marcar como Indisponível Temporariamente</DialogTitle>
          <DialogDescription>
            Configure substitutos para {specialist.name}. Clientes continuarão na carteira, mas calls serão roteadas para substitutos.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="flex items-start gap-2 p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
            <AlertTriangle className="h-4 w-4 text-blue-600 dark:text-blue-400 mt-0.5 flex-shrink-0" />
            <p className="text-sm text-blue-800 dark:text-blue-200">
              Os clientes continuarão na carteira deste especialista. Quando agendarem calls, o sistema tentará os substitutos na ordem de prioridade.
            </p>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label>Substitutos (máximo 3)</Label>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={addSubstitute}
                disabled={substitutes.length >= 3}
              >
                Adicionar Substituto
              </Button>
            </div>

            {substitutes.map((sub, index) => (
              <div key={index} className="flex items-center gap-2 p-3 border rounded-lg">
                <div className="flex-1 space-y-2">
                  <Label className="text-xs text-muted-foreground">
                    Prioridade {sub.priority}
                  </Label>
                  <Select
                    value={sub.id}
                    onValueChange={(value) => updateSubstitute(index, value)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione um especialista" />
                    </SelectTrigger>
                    <SelectContent>
                      {availableSpecialists
                        .filter((s) => !substitutes.some((sub2, i) => i !== index && sub2.id === s.id))
                        .map((s) => (
                          <SelectItem key={s.id} value={s.id}>
                            {s.name} ({s.email})
                          </SelectItem>
                        ))}
                    </SelectContent>
                  </Select>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => removeSubstitute(index)}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            ))}

            {substitutes.length === 0 && (
              <p className="text-sm text-muted-foreground text-center py-4">
                Nenhum substituto configurado. Clique em "Adicionar Substituto" para começar.
              </p>
            )}
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setSubstitutesState([])
                onOpenChange(false)
              }}
              disabled={setSubstitutes.isPending}
            >
              Cancelar
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={setSubstitutes.isPending || substitutes.length === 0 || substitutes.some((s) => !s.id)}
            >
              {setSubstitutes.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Marcar como Indisponível
            </Button>
          </DialogFooter>
        </div>
      </DialogContent>
    </Dialog>
  )
}
