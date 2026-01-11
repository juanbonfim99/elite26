import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { EmptyState } from '@/components/shared/empty-state'
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, AlertCircle } from 'lucide-react'
import { useAvailabilityDates } from '@/hooks/use-availability'
import { format, parseISO } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { cn } from '@/lib/utils'

interface DateSelectorProps {
  subscriptionId: string
  specialistId: string
  onBack: () => void
  onSelect: (date: string) => void
}

export function DateSelector({ subscriptionId, specialistId, onBack, onSelect }: DateSelectorProps) {
  const [currentPage, setCurrentPage] = useState(1)
  const [cachedData, setCachedData] = useState<any>(null)
  const getDates = useAvailabilityDates()

  useEffect(() => {
    setCachedData(null) // Limpa cache antes de nova busca
    getDates.mutate(
      { subscriptionId, specialistId, page: currentPage },
      {
        onSuccess: (data) => {
          setCachedData(data)
        },
      }
    )
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentPage, subscriptionId, specialistId])

  const handlePreviousPage = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1)
    }
  }

  const handleNextPage = () => {
    if (currentPage < 3) {
      setCurrentPage(currentPage + 1)
    }
  }

  const formatDateLabel = (dateStr: string) => {
    const date = parseISO(dateStr)
    return format(date, "EEE, dd MMM", { locale: ptBR })
  }

  const getReasonMessage = () => {
    if (!cachedData?.reason) return null

    if (cachedData.reason === 'first_call') {
      return {
        type: 'info' as const,
        message: `Primeira call disponível a partir de ${formatDateLabel(cachedData.minDate)}`,
      }
    }

    if (cachedData.reason === 'after_30_days') {
      return {
        type: 'info' as const,
        message: `Próxima call disponível após período de 30 dias (a partir de ${formatDateLabel(cachedData.minDate)})`,
      }
    }

    return null
  }

  const reasonInfo = getReasonMessage()

  return (
    <Card>
      <CardHeader>
        <CardTitle>Escolha uma data</CardTitle>
        <CardDescription>
          Selecione o dia para sua consultoria (Página {currentPage} de 3)
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Info sobre regra Elite */}
        {reasonInfo && (
          <div className={cn(
            'flex items-start gap-3 p-4 rounded-lg',
            reasonInfo.type === 'info' && 'bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-900'
          )}>
            <AlertCircle className="h-5 w-5 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-blue-900 dark:text-blue-100">
              {reasonInfo.message}
            </p>
          </div>
        )}

        {/* Loading state */}
        {getDates.isPending && (
          <div className="space-y-3">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="h-16 bg-muted animate-pulse rounded-lg" />
            ))}
          </div>
        )}

        {/* Error state */}
        {getDates.isError && (
          <div className="p-6 text-center">
            <p className="text-sm text-red-600">
              Erro ao carregar datas disponíveis. Tente novamente.
            </p>
            <Button
              variant="outline"
              onClick={() => getDates.mutate({ subscriptionId, specialistId, page: currentPage })}
              className="mt-4"
            >
              Tentar novamente
            </Button>
          </div>
        )}

        {/* Success: Lista de datas */}
        {getDates.isSuccess && cachedData?.dates && cachedData.dates.length > 0 && (
          <div className="space-y-2">
            {cachedData.dates.map((dateInfo: any) => (
              <button
                key={dateInfo.date}
                onClick={() => onSelect(dateInfo.date)}
                className="w-full p-4 rounded-lg border-2 border-border hover:border-primary hover:bg-accent/50 transition-all group"
              >
                <div className="flex items-center justify-between">
                  <div className="text-left">
                    <p className="font-semibold text-base group-hover:text-primary transition-colors capitalize">
                      {formatDateLabel(dateInfo.date)}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {dateInfo.slotsCount} {dateInfo.slotsCount === 1 ? 'horário disponível' : 'horários disponíveis'}
                    </p>
                  </div>
                  <ChevronRight className="h-5 w-5 text-muted-foreground group-hover:text-primary transition-colors" />
                </div>
              </button>
            ))}
          </div>
        )}

        {/* Empty state */}
        {getDates.isSuccess && cachedData?.dates && cachedData.dates.length === 0 && (
          <EmptyState
            icon={CalendarIcon}
            title="Nenhum horário disponível"
            description="Não há horários disponíveis neste período. Tente outra página."
          />
        )}

        {/* Paginação */}
        {getDates.isSuccess && (
          <div className="flex items-center justify-between pt-4 border-t">
            <Button
              variant="outline"
              size="sm"
              onClick={handlePreviousPage}
              disabled={currentPage === 1 || getDates.isPending}
            >
              <ChevronLeft className="mr-2 h-4 w-4" />
              Anterior
            </Button>

            <div className="flex items-center gap-2">
              {[1, 2, 3].map((page) => (
                <button
                  key={page}
                  onClick={() => setCurrentPage(page)}
                  disabled={getDates.isPending}
                  className={cn(
                    'h-8 w-8 rounded-md text-sm font-medium transition-colors',
                    currentPage === page
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-muted hover:bg-muted/80 text-muted-foreground'
                  )}
                >
                  {page}
                </button>
              ))}
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={handleNextPage}
              disabled={currentPage === 3 || getDates.isPending}
            >
              Próxima
              <ChevronRight className="ml-2 h-4 w-4" />
            </Button>
          </div>
        )}

        {/* Botão Voltar (principal) */}
        <div className="flex justify-between pt-4">
          <Button variant="outline" onClick={onBack}>
            <ChevronLeft className="mr-2 h-4 w-4" />
            Voltar
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
