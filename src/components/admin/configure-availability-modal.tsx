import { useState, useEffect, useMemo } from 'react'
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
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { DaySchedule } from '@/components/availability/day-schedule'
import {
  useAvailability,
  useCreateAvailability,
  useDeleteAvailability,
  useUpdateCallInterval,
} from '@/hooks/use-availability'
import { Loader2, Clock, AlertCircle, Info } from 'lucide-react'
import { toast } from 'sonner'
import { supabase } from '@/lib/supabase'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import type { User, DayOfWeek } from '@/types'

const daysOfWeek: { value: DayOfWeek; label: string }[] = [
  { value: 'monday', label: 'Segunda-feira' },
  { value: 'tuesday', label: 'Terça-feira' },
  { value: 'wednesday', label: 'Quarta-feira' },
  { value: 'thursday', label: 'Quinta-feira' },
  { value: 'friday', label: 'Sexta-feira' },
  { value: 'saturday', label: 'Sábado' },
  { value: 'sunday', label: 'Domingo' },
]

interface ConfigureAvailabilityModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  specialist: User | null
  onSuccess?: () => void
}

export function ConfigureAvailabilityModal({
  open,
  onOpenChange,
  specialist,
  // onSuccess, // ON HOLD - não usado atualmente
}: ConfigureAvailabilityModalProps) {
  const { data: availability, isLoading } = useAvailability({
    specialistId: specialist?.id,
  })

  const createAvailability = useCreateAvailability()
  const deleteAvailability = useDeleteAvailability()
  const updateCallInterval = useUpdateCallInterval()

  const [selectedInterval, setSelectedInterval] = useState('30')
  const [savedInterval, setSavedInterval] = useState('30')
  const [isSavingInterval, setIsSavingInterval] = useState(false)

  // Sincronizar selectedInterval com o valor atual do specialist
  useEffect(() => {
    if (specialist?.call_interval_minutes) {
      const intervalStr = specialist.call_interval_minutes.toString()
      setSelectedInterval(intervalStr)
      setSavedInterval(intervalStr)
    }
  }, [specialist?.call_interval_minutes])

  // Calcular estatísticas de atualização
  const updateStats = useMemo(() => {
    if (!availability || availability.length === 0) {
      return {
        totalBlocks: 0,
        updatedByAdmin: 0,
        lastUpdate: null,
        hasRecentAdminUpdates: false,
      }
    }

    const blocks = availability as any[]
    const updatedByAdmin = blocks.filter(
      (block) => block.updated_by_user?.role === 'admin'
    ).length

    const lastUpdate = blocks
      .filter((block) => block.last_updated_at)
      .sort((a, b) => 
        new Date(b.last_updated_at).getTime() - new Date(a.last_updated_at).getTime()
      )[0]?.last_updated_at

    // Verificar se há atualizações por admin nos últimos 7 dias
    const sevenDaysAgo = new Date()
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)
    const hasRecentAdminUpdates = blocks.some(
      (block) =>
        block.updated_by_user?.role === 'admin' &&
        block.last_updated_at &&
        new Date(block.last_updated_at) > sevenDaysAgo
    )

    return {
      totalBlocks: blocks.length,
      updatedByAdmin,
      lastUpdate,
      hasRecentAdminUpdates,
    }
  }, [availability])

  const getBlocksForDay = (day: DayOfWeek) => {
    return (availability as any)?.filter((block: any) => block.day_of_week === day) || []
  }

  if (!specialist) return null

  const handleAddBlock = async (
    dayOfWeek: DayOfWeek,
    data: { start_time: string; end_time: string }
  ) => {
    try {
      await createAvailability.mutateAsync({
        specialist_id: specialist.id,
        day_of_week: dayOfWeek,
        ...data,
      })
      toast.success('Horário adicionado!', {
        description: `${data.start_time} - ${data.end_time}`,
      })
    } catch (error) {
      console.error('Error adding availability:', error)
      toast.error('Erro ao adicionar horário', {
        description: 'Tente novamente em alguns instantes',
      })
    }
  }

  const handleDeleteBlock = async (blockId: string) => {
    try {
      await deleteAvailability.mutateAsync({
        id: blockId,
        specialistId: specialist.id,
      })
      toast.success('Horário removido com sucesso')
    } catch (error) {
      console.error('Error deleting availability:', error)
      toast.error('Erro ao remover horário', {
        description: 'Tente novamente em alguns instantes',
      })
    }
  }

  const handleCopyFromDay = async (targetDay: DayOfWeek, sourceDayOfWeek: DayOfWeek) => {
    try {
      // Buscar blocos do dia de origem
      const sourceBlocks = (availability as any)?.filter(
        (block: any) => block.day_of_week === sourceDayOfWeek
      ) || []

      if (sourceBlocks.length === 0) return

      // Criar os mesmos blocos para o dia de destino
      const promises = sourceBlocks.map((block: any) =>
        createAvailability.mutateAsync({
          specialist_id: specialist.id,
          day_of_week: targetDay,
          start_time: block.start_time,
          end_time: block.end_time,
        })
      )

      await Promise.all(promises)

      toast.success('Horários copiados!', {
        description: `${sourceBlocks.length} horário(s) copiado(s) com sucesso`,
      })
    } catch (error) {
      console.error('Error copying availability:', error)
      toast.error('Erro ao copiar horários', {
        description: 'Tente novamente em alguns instantes',
      })
    }
  }

  const handleResetDay = async (dayOfWeek: DayOfWeek) => {
    try {
      // Buscar todos os blocos do dia
      const blocksToDelete = (availability as any)?.filter(
        (block: any) => block.day_of_week === dayOfWeek
      ) || []

      if (blocksToDelete.length === 0) return

      // Deletar todos os blocos
      const promises = blocksToDelete.map((block: any) =>
        deleteAvailability.mutateAsync({
          id: block.id,
          specialistId: specialist.id,
        })
      )

      await Promise.all(promises)

      toast.success('Dia limpo com sucesso!', {
        description: `${blocksToDelete.length} horário(s) removido(s)`,
      })
    } catch (error) {
      console.error('Error resetting day:', error)
      toast.error('Erro ao limpar dia', {
        description: 'Tente novamente em alguns instantes',
      })
    }
  }

  const handleSaveInterval = async () => {
    setIsSavingInterval(true)
    try {
      await updateCallInterval.mutateAsync({
        userId: specialist.id,
        interval: parseInt(selectedInterval),
      })
      
      // Atualizar o estado local imediatamente para dar feedback visual
      setSavedInterval(selectedInterval)
      
      // Recarregar os dados do specialist do banco
      const { error } = await supabase
        .from('users')
        .select('*')
        .eq('id', specialist.id)
        .single()
      
      if (error) {
        console.error('Error refetching user:', error)
      }
      
      toast.success('Intervalo atualizado!', {
        description: `${selectedInterval} minutos entre calls`,
      })
    } catch (error) {
      console.error('Error updating interval:', error)
      toast.error('Erro ao atualizar intervalo', {
        description: 'Tente novamente em alguns instantes',
      })
    } finally {
      setIsSavingInterval(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[800px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Configurar Disponibilidade</DialogTitle>
          <DialogDescription>
            Configure os horários de disponibilidade e intervalo entre calls para {specialist.name}
          </DialogDescription>
        </DialogHeader>

        {/* Resumo de atualizações */}
        {updateStats.totalBlocks > 0 && (
          <Card className="border-blue-200 bg-blue-50/50 dark:border-blue-800 dark:bg-blue-950/20">
            <CardContent className="p-3">
              <div className="flex items-start gap-2">
                <Info className="h-4 w-4 text-blue-600 dark:text-blue-400 mt-0.5 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-sm">
                    <span className="text-muted-foreground">
                      {updateStats.totalBlocks} horário(s) configurado(s)
                    </span>
                    {updateStats.updatedByAdmin > 0 && (
                      <>
                        <span className="text-muted-foreground">•</span>
                        <Badge variant="outline" className="text-xs">
                          {updateStats.updatedByAdmin} modificado(s) por admin
                        </Badge>
                      </>
                    )}
                    {updateStats.lastUpdate && (
                      <>
                        <span className="text-muted-foreground">•</span>
                        <span className="text-xs text-muted-foreground">
                          Última atualização:{' '}
                          {format(new Date(updateStats.lastUpdate), "dd/MM/yyyy 'às' HH:mm", {
                            locale: ptBR,
                          })}
                        </span>
                      </>
                    )}
                  </div>
                  {updateStats.hasRecentAdminUpdates && (
                    <div className="mt-2 flex items-center gap-2 text-xs text-amber-600 dark:text-amber-400">
                      <AlertCircle className="h-3 w-3" />
                      <span>
                        Alguns horários foram modificados por administrador recentemente
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        <div className="space-y-6 mt-4">
          {/* Intervalo entre calls */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Clock className="h-5 w-5" />
                Intervalo entre Calls
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground">
                Defina quanto tempo o especialista precisa entre uma call e outra para preparação
              </p>
              <RadioGroup
                value={selectedInterval}
                onValueChange={setSelectedInterval}
                className="flex flex-col space-y-2"
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="15" id="interval-15" />
                  <Label htmlFor="interval-15" className="cursor-pointer">
                    15 minutos
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="30" id="interval-30" />
                  <Label htmlFor="interval-30" className="cursor-pointer">
                    30 minutos (recomendado)
                  </Label>
                </div>
              </RadioGroup>
              {selectedInterval !== savedInterval && (
                <Button
                  onClick={handleSaveInterval}
                  disabled={isSavingInterval}
                  size="sm"
                  className="w-full sm:w-auto"
                >
                  {isSavingInterval && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  {isSavingInterval ? 'Salvando...' : 'Salvar Intervalo'}
                </Button>
              )}
            </CardContent>
          </Card>

          {/* Disponibilidade por dia */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Horários Disponíveis</h3>
            {isLoading ? (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                {[...Array(7)].map((_, i) => (
                  <div
                    key={i}
                    className="h-48 rounded-lg border bg-card animate-pulse"
                  />
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                {daysOfWeek.map((day) => (
                  <div key={day.value} className="min-w-0">
                    <DaySchedule
                      dayOfWeek={day.value}
                      dayLabel={day.label}
                      blocks={getBlocksForDay(day.value)}
                      allBlocks={availability || []}
                      onAddBlock={(data) => handleAddBlock(day.value, data)}
                      onDeleteBlock={handleDeleteBlock}
                      onCopyFromDay={(sourceDayOfWeek) => handleCopyFromDay(day.value, sourceDayOfWeek)}
                      onResetDay={() => handleResetDay(day.value)}
                    />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
          >
            Fechar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
