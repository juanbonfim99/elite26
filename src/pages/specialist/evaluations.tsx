import { useState, useMemo } from 'react'
import { useAuth } from '@/hooks/use-auth'
import { useCalls } from '@/hooks/use-calls'
import { AppShell } from '@/components/layout/app-shell'
import { PageHeader } from '@/components/shared/page-header'
import { EvaluationCard } from '@/components/calls/evaluation-card'
import { StatCard } from '@/components/shared/stat-card'
import { DateRangePicker } from '@/components/ui/date-range-picker'
import { EmptyState } from '@/components/shared/empty-state'
import { Badge } from '@/components/ui/badge'
import {
  Star,
  TrendingUp,
  MessageSquare,
  Star as StarIcon,
  Calendar,
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { parseDate, type CalendarDate } from '@internationalized/date'
// import { getLocalTimeZone } from '@internationalized/date' // Não usado

// Tipo para RangeValue (não exportado pelo @internationalized/date)
type RangeValue<T> = {
  start: T
  end: T
} | null

export default function SpecialistEvaluationsPage() {
  const { user, loading } = useAuth()
  const navigate = useNavigate()

  // Estado para filtro de data usando React Aria
  const [dateRange, setDateRange] = useState<RangeValue<CalendarDate> | null>(null)

  // Para debug: se não conseguir dados do user, usar ID fixo
  const specialistId = user?.id || 'e1a3a028-314b-47d4-ad11-496eb053986b'


  // Buscar calls com avaliações
  const { data: calls, isLoading } = useCalls({
    specialistId: specialistId,
  })

  // Filtrar apenas calls com avaliações
  const evaluatedCalls = useMemo(() => {
    if (!calls) return []
    return calls.filter(call => call.evaluation)
  }, [calls])

  // Filtrar baseado no filtro de data
  const filteredEvaluations = useMemo(() => {
    if (!dateRange?.start && !dateRange?.end) return evaluatedCalls

    return evaluatedCalls.filter(call => {
      const callDate = new Date(call.scheduled_at)
      const callCalendarDate = parseDate(
        callDate.toISOString().split('T')[0]
      )
      const start = dateRange.start
      const end = dateRange.end

      if (start && end) {
        return (
          callCalendarDate.compare(start) >= 0 &&
          callCalendarDate.compare(end) <= 0
        )
      } else if (start) {
        return callCalendarDate.compare(start) >= 0
      } else if (end) {
        return callCalendarDate.compare(end) <= 0
      }

      return true
    })
  }, [evaluatedCalls, dateRange])

  // Estatísticas das avaliações
  const evaluationStats = useMemo(() => {
    if (!filteredEvaluations.length) return null

    const evaluations = filteredEvaluations.map(call => call.evaluation!)
    const ratings = evaluations.map(e => e.rating)

    const averageRating = ratings.reduce((a, b) => a + b, 0) / ratings.length
    const totalEvaluations = evaluations.length
    const commentsCount = evaluations.filter(e => e.comment && e.comment.trim()).length

    const ratingDistribution = [1, 2, 3, 4, 5].map(rating =>
      ratings.filter(r => r === rating).length
    )

    return {
      averageRating: Math.round(averageRating * 10) / 10,
      totalEvaluations,
      commentsCount,
      ratingDistribution: {
        1: ratingDistribution[0],
        2: ratingDistribution[1],
        3: ratingDistribution[2],
        4: ratingDistribution[3],
        5: ratingDistribution[4],
      },
    }
  }, [filteredEvaluations])

  // Auth check
  if (loading) return null
  if (!user || user.role !== 'specialist') {
    navigate('/login')
    return null
  }

  // Redirecionar especialistas suspensos
  if (user.status === 'suspended') {
    navigate('/specialist/suspended')
    return null
  }

  return (
    <AppShell role="specialist">
      <PageHeader
        title="Avaliações dos Clientes"
        description="Veja o feedback e comentários dos seus clientes"
      />

      {isLoading ? (
        <div className="space-y-6">
          {/* Loading stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-24 bg-muted animate-pulse rounded-lg" />
            ))}
          </div>
          {/* Loading evaluations */}
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-40 bg-muted animate-pulse rounded-lg" />
            ))}
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Estatísticas */}
          {evaluationStats && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <StatCard
                title="Avaliação Média"
                value={`${evaluationStats.averageRating}`}
                icon={Star}
                description="De 5 estrelas"
                className="border-yellow-200 bg-yellow-50 dark:border-yellow-800 dark:bg-yellow-950/10"
              />
              <StatCard
                title="Total de Avaliações"
                value={evaluationStats.totalEvaluations}
                icon={TrendingUp}
                description="Calls avaliadas"
              />
              <StatCard
                title="Comentários"
                value={evaluationStats.commentsCount}
                icon={MessageSquare}
                description="Com feedback"
              />
              <StatCard
                title="Satisfação"
                value={`${Math.round((((evaluationStats.ratingDistribution as any)[4] || 0) + ((evaluationStats.ratingDistribution as any)[5] || 0)) / evaluationStats.totalEvaluations * 100)}%`}
                icon={StarIcon}
                description="4-5 estrelas"
                className="border-green-200 bg-green-50 dark:border-green-800 dark:bg-green-950/10"
              />
            </div>
          )}

          {/* Controles */}
          <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm font-medium">Filtrar por período:</span>
              </div>
              <DateRangePicker
                value={dateRange}
                onChange={setDateRange}
              />
            </div>

            <div className="text-sm text-muted-foreground">
              {filteredEvaluations.length} de {evaluatedCalls.length} avaliações
            </div>
          </div>


          {/* Distribuição de Ratings */}
          {evaluationStats && (
            <div className="bg-muted/50 rounded-lg p-4">
              <h3 className="text-sm font-medium mb-3">Distribuição das Avaliações</h3>
              <div className="grid grid-cols-5 gap-2">
                {[5, 4, 3, 2, 1].map((rating) => (
                  <div key={rating} className="text-center">
                    <div className="flex items-center justify-center gap-1 mb-1">
                      {[...Array(rating)].map((_, i) => (
                        <StarIcon key={i} className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                      ))}
                    </div>
                    <Badge variant="secondary" className="text-xs">
                      {(evaluationStats.ratingDistribution as any)[rating]}
                    </Badge>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Avaliações */}
          {filteredEvaluations.length > 0 ? (
            <div className="space-y-4">
              {filteredEvaluations.map((call) => (
                <EvaluationCard
                  key={call.id}
                  call={call}
                  variant="specialist"
                />
              ))}
            </div>
          ) : (
            <EmptyState
              icon={Star}
              title="Nenhuma avaliação encontrada"
              description={
                dateRange?.start || dateRange?.end
                  ? "Tente ajustar o filtro de período"
                  : "Seus clientes ainda não avaliaram nenhuma consultoria"
              }
            />
          )}
        </div>
      )}
    </AppShell>
  )
}
