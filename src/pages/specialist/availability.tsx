import { useState, useEffect } from 'react'
import { useAuth } from '@/hooks/use-auth'
import {
  useAvailability,
  useCreateAvailability,
  useDeleteAvailability,
  useUpdateCallInterval,
} from '@/hooks/use-availability'
import { AppShell } from '@/components/layout/app-shell'
import { PageHeader } from '@/components/shared/page-header'
import { DaySchedule } from '@/components/availability/day-schedule'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Button } from '@/components/ui/button'
import { useNavigate } from 'react-router-dom'
import { Clock } from 'lucide-react'
import { toast } from 'sonner'
import { supabase } from '@/lib/supabase'
import type { DayOfWeek } from '@/types'

const daysOfWeek: { value: DayOfWeek; label: string }[] = [
  { value: 'monday', label: 'Segunda-feira' },
  { value: 'tuesday', label: 'Terça-feira' },
  { value: 'wednesday', label: 'Quarta-feira' },
  { value: 'thursday', label: 'Quinta-feira' },
  { value: 'friday', label: 'Sexta-feira' },
  { value: 'saturday', label: 'Sábado' },
  { value: 'sunday', label: 'Domingo' },
]

export default function SpecialistAvailabilityPage() {
  const { user, loading } = useAuth()
  const navigate = useNavigate()

  const { data: availability, isLoading } = useAvailability({
    specialistId: user?.id,
  })

  const createAvailability = useCreateAvailability()
  const deleteAvailability = useDeleteAvailability()
  const updateCallInterval = useUpdateCallInterval()

  const [selectedInterval, setSelectedInterval] = useState('30')
  const [savedInterval, setSavedInterval] = useState('30')
  const [isSavingInterval, setIsSavingInterval] = useState(false)

  // Sincronizar selectedInterval com o valor atual do user
  useEffect(() => {
    if (user?.call_interval_minutes) {
      const intervalStr = user.call_interval_minutes.toString()
      setSelectedInterval(intervalStr)
      setSavedInterval(intervalStr)
    }
  }, [user?.call_interval_minutes])

  if (loading) return null
  if (!user || user.role !== 'specialist') {
    navigate('/login')
    return null
  }

  const handleAddBlock = async (
    dayOfWeek: DayOfWeek,
    data: { start_time: string; end_time: string }
  ) => {
    try {
      await createAvailability.mutateAsync({
        specialist_id: user.id,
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
        specialistId: user.id,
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
      const sourceBlocks = availability?.filter(
        block => block.day_of_week === sourceDayOfWeek
      ) || []

      if (sourceBlocks.length === 0) return

      // Criar os mesmos blocos para o dia de destino
      const promises = sourceBlocks.map(block =>
        createAvailability.mutateAsync({
          specialist_id: user.id,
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
      const blocksToDelete = availability?.filter(
        block => block.day_of_week === dayOfWeek
      ) || []

      if (blocksToDelete.length === 0) return

      // Deletar todos os blocos
      const promises = blocksToDelete.map(block =>
        deleteAvailability.mutateAsync({
          id: block.id,
          specialistId: user.id,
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
        userId: user.id,
        interval: parseInt(selectedInterval),
      })
      
      // Atualizar o estado local imediatamente para dar feedback visual
      setSavedInterval(selectedInterval)
      
      // Recarregar os dados do user do banco
      const { data: updatedUser, error } = await supabase
        .from('users')
        .select('*')
        .eq('id', user.id)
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

  const getBlocksForDay = (day: DayOfWeek) => {
    return availability?.filter((block) => block.day_of_week === day) || []
  }

  return (
    <AppShell role="specialist">
      <PageHeader
        title="Minha Agenda"
        description="Configure sua disponibilidade e intervalos entre calls"
      />

      {/* Intervalo entre calls */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Clock className="h-5 w-5" />
            Intervalo entre Calls
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Defina quanto tempo você precisa entre uma call e outra para preparação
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
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="45" id="interval-45" />
              <Label htmlFor="interval-45" className="cursor-pointer">
                45 minutos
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
              {isSavingInterval ? 'Salvando...' : 'Salvar Intervalo'}
            </Button>
          )}
        </CardContent>
      </Card>

      {/* Disponibilidade por dia */}
      <div className="space-y-4">
        <h2 className="text-lg font-semibold">Horários Disponíveis</h2>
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
              <DaySchedule
                key={day.value}
                dayOfWeek={day.value}
                dayLabel={day.label}
                blocks={getBlocksForDay(day.value)}
                allBlocks={availability || []}
                onAddBlock={(data) => handleAddBlock(day.value, data)}
                onDeleteBlock={handleDeleteBlock}
                onCopyFromDay={(sourceDayOfWeek) => handleCopyFromDay(day.value, sourceDayOfWeek)}
                onResetDay={() => handleResetDay(day.value)}
              />
            ))}
          </div>
        )}
      </div>
    </AppShell>
  )
}
