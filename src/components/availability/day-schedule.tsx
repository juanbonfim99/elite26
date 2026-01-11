import { useState } from 'react'
import { Card, CardContent, CardTitle } from '@/components/ui/card'
// import { CardHeader } from '@/components/ui/card' // Não usado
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
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { Badge } from '@/components/ui/badge'
import { useAuth } from '@/hooks/use-auth'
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
  const { user } = useAuth()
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
    <Card className="overflow-hidden">
      <CardContent className="p-4 space-y-3">
        {/* Nome dos dias */}
        <div className="flex items-center gap-2">
          <CardTitle className="text-base font-medium">{dayLabel}</CardTitle>
          {blocks.length > 0 && (
            <span className="text-xs text-muted-foreground whitespace-nowrap">
              ({blocks.length}/{MAX_BLOCKS_PER_DAY})
            </span>
          )}
        </div>

        {/* Botões */}
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-2">
          {blocks.length > 0 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={handleResetClick}
              className="h-8 text-destructive hover:text-destructive w-full sm:w-auto"
            >
              <RotateCcw className="h-4 w-4 sm:mr-0 mr-2" />
              <span className="sm:hidden">Limpar</span>
            </Button>
          )}
          {daysWithBlocks.length > 0 && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-8 w-full sm:w-auto"
                >
                  <Copy className="h-4 w-4 sm:mr-0 mr-2" />
                  <span className="sm:hidden">Copiar</span>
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
            className="h-8 w-full sm:w-auto whitespace-nowrap"
            disabled={!canAddMore}
          >
            <Plus className="h-4 w-4 sm:mr-0 mr-1" />
            <span className="sm:hidden">Adicionar</span>
          </Button>
        </div>

        {/* Horários */}
        {blocks.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-4">
            Nenhum horário configurado
          </p>
        ) : (
          <div className="space-y-2">
            {blocks.map((block) => {
              const blockWithUser = block as any
              const updatedByUser = blockWithUser.updated_by_user
              const wasUpdatedByAdmin = updatedByUser && updatedByUser.role === 'admin'
              const wasUpdatedByOther = updatedByUser && updatedByUser.id !== user?.id
              
              return (
                <div
                  key={block.id}
                  className={`flex flex-col gap-1 rounded-md border px-3 py-2 ${
                    wasUpdatedByAdmin
                      ? 'bg-amber-50/50 border-amber-200 dark:bg-amber-950/20 dark:border-amber-800'
                      : 'bg-muted/50'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium">
                        {block.start_time.slice(0, 5)} - {block.end_time.slice(0, 5)}
                      </span>
                      {wasUpdatedByAdmin && (
                        <Badge variant="outline" className="text-xs border-amber-300 text-amber-700 dark:border-amber-700 dark:text-amber-300">
                          Admin
                        </Badge>
                      )}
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
                  {block.last_updated_at && (wasUpdatedByAdmin || wasUpdatedByOther) && (
                    <div className="text-xs text-muted-foreground">
                      {wasUpdatedByAdmin ? (
                        <span className="text-amber-700 dark:text-amber-300">
                          Modificado por administrador
                        </span>
                      ) : (
                        <span>Atualizado por {updatedByUser?.name || 'outro usuário'}</span>
                      )}
                      {block.last_updated_at && (
                        <span className="ml-1">
                          em {format(new Date(block.last_updated_at), "dd/MM/yyyy 'às' HH:mm", { locale: ptBR })}
                        </span>
                      )}
                    </div>
                  )}
                </div>
              )
            })}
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
