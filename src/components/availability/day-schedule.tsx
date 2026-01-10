import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { TimeBlockForm } from './time-block-form'
import { ConfirmModal } from '@/components/shared/confirm-modal'
import { Plus, Trash2, Copy, RotateCcw } from 'lucide-react'
import { toast } from 'sonner'
import type { SpecialistAvailability, DayOfWeek } from '@/types'

const MAX_BLOCKS_PER_DAY = 3

const dayLabels: Record<DayOfWeek, string> = {
  monday: 'Segunda-feira',
  tuesday: 'Terça-feira',
  wednesday: 'Quarta-feira',
  thursday: 'Quinta-feira',
  friday: 'Sexta-feira',
  saturday: 'Sábado',
  sunday: 'Domingo',
}

interface DayScheduleProps {
  dayOfWeek: DayOfWeek
  dayLabel: string
  blocks: SpecialistAvailability[]
  allBlocks: SpecialistAvailability[]
  onAddBlock: (data: { start_time: string; end_time: string }) => void
  onDeleteBlock: (blockId: string) => void
  onCopyFromDay: (sourceDayOfWeek: DayOfWeek) => void
  onResetDay: () => void
}

export function DaySchedule({
  dayOfWeek,
  dayLabel,
  blocks,
  allBlocks,
  onAddBlock,
  onDeleteBlock,
  onCopyFromDay,
  onResetDay,
}: DayScheduleProps) {
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [deleteModalOpen, setDeleteModalOpen] = useState(false)
  const [resetModalOpen, setResetModalOpen] = useState(false)
  const [blockToDelete, setBlockToDelete] = useState<string | null>(null)

  const canAddMore = blocks.length < MAX_BLOCKS_PER_DAY

  // Buscar dias que têm horários configurados (exceto o dia atual)
  const daysWithBlocks = Object.keys(dayLabels).filter(day => {
    const dayKey = day as DayOfWeek
    if (dayKey === dayOfWeek) return false
    return allBlocks.some(block => block.day_of_week === dayKey)
  }) as DayOfWeek[]

  const handleAddClick = () => {
    if (!canAddMore) {
      toast.error('Limite atingido', {
        description: `Máximo de ${MAX_BLOCKS_PER_DAY} horários por dia`,
      })
      return
    }
    setIsFormOpen(true)
  }

  const handleDeleteClick = (blockId: string) => {
    setBlockToDelete(blockId)
    setDeleteModalOpen(true)
  }

  const handleConfirmDelete = () => {
    if (blockToDelete) {
      onDeleteBlock(blockToDelete)
      setBlockToDelete(null)
    }
  }

  const handleCopyFromDay = (sourceDayOfWeek: DayOfWeek) => {
    const sourceBlocks = allBlocks.filter(b => b.day_of_week === sourceDayOfWeek)
    
    // Validar se não vai ultrapassar o limite
    if (blocks.length + sourceBlocks.length > MAX_BLOCKS_PER_DAY) {
      toast.error('Não é possível copiar', {
        description: `Você já tem ${blocks.length} horário(s). Copiar ${sourceBlocks.length} ultrapassaria o limite de ${MAX_BLOCKS_PER_DAY}.`,
      })
      return
    }

    onCopyFromDay(sourceDayOfWeek)
  }

  const handleResetClick = () => {
    if (blocks.length === 0) {
      toast.info('Nada para limpar', {
        description: 'Este dia não tem horários configurados',
      })
      return
    }
    setResetModalOpen(true)
  }

  const handleConfirmReset = () => {
    onResetDay()
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
        <div className="flex items-center gap-2">
          <CardTitle className="text-base font-medium">{dayLabel}</CardTitle>
          {blocks.length > 0 && (
            <span className="text-xs text-muted-foreground">
              ({blocks.length}/{MAX_BLOCKS_PER_DAY})
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          {blocks.length > 0 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={handleResetClick}
              className="h-8 text-destructive hover:text-destructive"
            >
              <RotateCcw className="h-4 w-4" />
            </Button>
          )}
          {daysWithBlocks.length > 0 && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-8"
                >
                  <Copy className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                {daysWithBlocks.map((day) => (
                  <DropdownMenuItem
                    key={day}
                    onClick={() => handleCopyFromDay(day)}
                  >
                    Copiar de {dayLabels[day]}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          )}
          <Button
            variant="outline"
            size="sm"
            onClick={handleAddClick}
            className="h-8"
            disabled={!canAddMore}
          >
            <Plus className="h-4 w-4 mr-1" />
            Adicionar
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {blocks.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-4">
            Nenhum horário configurado
          </p>
        ) : (
          <div className="space-y-2">
            {blocks.map((block) => (
              <div
                key={block.id}
                className="flex items-center justify-between rounded-md border bg-muted/50 px-3 py-2"
              >
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium">
                    {block.start_time.slice(0, 5)} - {block.end_time.slice(0, 5)}
                  </span>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleDeleteClick(block.id)}
                  className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </div>
        )}
      </CardContent>

      <TimeBlockForm
        open={isFormOpen}
        onOpenChange={setIsFormOpen}
        dayOfWeek={dayOfWeek}
        onSubmit={onAddBlock}
        existingBlocks={blocks}
      />

      <ConfirmModal
        open={deleteModalOpen}
        onOpenChange={setDeleteModalOpen}
        onConfirm={handleConfirmDelete}
        variant="destructive"
        title="Remover horário?"
        description="Esta ação não pode ser desfeita. O horário será removido permanentemente da sua disponibilidade."
        confirmText="Remover"
        cancelText="Cancelar"
      />

      <ConfirmModal
        open={resetModalOpen}
        onOpenChange={setResetModalOpen}
        onConfirm={handleConfirmReset}
        variant="warning"
        title={`Limpar todos os horários de ${dayLabel}?`}
        description={`Todos os ${blocks.length} horário(s) configurado(s) para este dia serão removidos permanentemente.`}
        confirmText="Sim, limpar tudo"
        cancelText="Cancelar"
      />
    </Card>
  )
}
