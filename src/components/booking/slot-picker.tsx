import { useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { EmptyState } from '@/components/shared/empty-state'
import { ChevronLeft, Clock, Loader2 } from 'lucide-react'
import { useAvailabilitySlots } from '@/hooks/use-availability'
import { format, parseISO } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { cn } from '@/lib/utils'

interface SlotPickerProps {
  specialistId: string
  selectedDate: string // YYYY-MM-DD
  onBack: () => void
  onSelect: (slot: string) => void
}

export function SlotPicker({ specialistId, selectedDate, onBack, onSelect }: SlotPickerProps) {
  const [cachedSlots, setCachedSlots] = useState<any>(null)
  const getSlots = useAvailabilitySlots()

  useEffect(() => {
    console.log('🔄 [SlotPicker] useEffect disparado - carregando slots para:', selectedDate)
    setCachedSlots(null) // Limpa cache antes de nova busca
    getSlots.mutate(
      { specialistId, date: selectedDate },
      {
        onSuccess: (data) => {
          setCachedSlots(data)
        },
      }
    )
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [specialistId, selectedDate])

  const formatDateHeader = () => {
    const date = parseISO(selectedDate)
    return format(date, "EEEE, dd 'de' MMMM", { locale: ptBR })
  }

  // Agrupar slots por período (manhã/tarde/noite)
  const groupSlotsByPeriod = (slots: string[]) => {
    const periods = {
      morning: [] as string[],   // 06:00 - 11:59
      afternoon: [] as string[], // 12:00 - 17:59
      evening: [] as string[],   // 18:00 - 23:59
    }

    slots.forEach((slot) => {
      const [hour] = slot.split(':').map(Number)
      
      if (hour >= 6 && hour < 12) {
        periods.morning.push(slot)
      } else if (hour >= 12 && hour < 18) {
        periods.afternoon.push(slot)
      } else {
        periods.evening.push(slot)
      }
    })

    return periods
  }

  const renderSlots = (slots: string[], availableSlots: string[], occupiedSlots: string[]) => {
    if (slots.length === 0) return null

    return (
      <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
        {slots.map((slot) => {
          const isAvailable = availableSlots.includes(slot)
          const isOccupied = occupiedSlots.includes(slot)

          return (
            <button
              key={slot}
              onClick={() => isAvailable && onSelect(slot)}
              disabled={isOccupied}
              className={cn(
                'p-3 rounded-lg font-semibold text-sm transition-all',
                isAvailable && 'bg-blue-500 text-white hover:bg-blue-600 hover:scale-105 cursor-pointer shadow-sm',
                isOccupied && 'bg-gray-200 dark:bg-gray-800 text-gray-400 dark:text-gray-600 cursor-not-allowed opacity-60'
              )}
            >
              {slot}
            </button>
          )
        })}
      </div>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Escolha um horário</CardTitle>
        <CardDescription className="capitalize">
          {formatDateHeader()}
        </CardDescription>
        <div className="flex items-center gap-2 text-xs text-muted-foreground bg-muted px-3 py-2 rounded-md mt-2">
          <Clock className="h-3.5 w-3.5" />
          <span>Horário de Brasília (UTC-3)</span>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Loading state */}
        {getSlots.isPending && (
          <div className="flex flex-col items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary mb-4" />
            <p className="text-sm text-muted-foreground">Carregando horários...</p>
          </div>
        )}

        {/* Error state */}
        {getSlots.isError && (
          <div className="p-6 text-center space-y-3">
            <div className="text-red-600">
              <p className="font-semibold text-sm mb-2">Erro ao carregar horários</p>
              <p className="text-xs text-muted-foreground">
                {getSlots.error instanceof Error ? getSlots.error.message : 'Erro desconhecido'}
              </p>
            </div>
            <Button
              variant="outline"
              onClick={() => {
                console.log('🔄 [SlotPicker] Tentando novamente...')
                getSlots.reset()
                getSlots.mutate({ specialistId, date: selectedDate })
              }}
              className="mt-4"
            >
              Tentar novamente
            </Button>
          </div>
        )}

        {/* Success: Lista de slots */}
        {getSlots.isSuccess && cachedSlots?.allSlots && cachedSlots.allSlots.length > 0 && (
          <>
            {/* Legenda */}
            <div className="flex items-center justify-center gap-6 pb-4 border-b">
              <div className="flex items-center gap-2">
                <div className="h-4 w-4 rounded bg-blue-500" />
                <span className="text-xs text-muted-foreground">Disponível</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="h-4 w-4 rounded bg-gray-200 dark:bg-gray-800" />
                <span className="text-xs text-muted-foreground">Ocupado</span>
              </div>
            </div>

            {(() => {
              const periods = groupSlotsByPeriod(cachedSlots.allSlots)

              return (
                <>
                  {/* Manhã */}
                  {periods.morning.length > 0 && (
                    <div>
                      <h4 className="text-sm font-semibold mb-3 text-muted-foreground">
                        Manhã
                      </h4>
                      {renderSlots(
                        periods.morning,
                        cachedSlots.availableSlots,
                        cachedSlots.occupiedSlots
                      )}
                    </div>
                  )}

                  {/* Tarde */}
                  {periods.afternoon.length > 0 && (
                    <div>
                      <h4 className="text-sm font-semibold mb-3 text-muted-foreground">
                        Tarde
                      </h4>
                      {renderSlots(
                        periods.afternoon,
                        cachedSlots.availableSlots,
                        cachedSlots.occupiedSlots
                      )}
                    </div>
                  )}

                  {/* Noite */}
                  {periods.evening.length > 0 && (
                    <div>
                      <h4 className="text-sm font-semibold mb-3 text-muted-foreground">
                        Noite
                      </h4>
                      {renderSlots(
                        periods.evening,
                        cachedSlots.availableSlots,
                        cachedSlots.occupiedSlots
                      )}
                    </div>
                  )}
                </>
              )
            })()}
          </>
        )}

        {/* Empty state */}
        {getSlots.isSuccess && cachedSlots?.allSlots && cachedSlots.allSlots.length === 0 && (
          <EmptyState
            icon={Clock}
            title="Sem horários configurados"
            description="O especialista ainda não configurou horários para este dia"
          />
        )}

        {/* Botão Voltar */}
        <div className="flex justify-between pt-4">
          <Button variant="outline" onClick={onBack} disabled={getSlots.isPending}>
            <ChevronLeft className="mr-2 h-4 w-4" />
            Voltar
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
