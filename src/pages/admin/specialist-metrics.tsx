import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useAuth } from '@/hooks/use-auth'
import { AppShell } from '@/components/layout/app-shell'
import { PageHeader } from '@/components/shared/page-header'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { useSpecialistDetailedMetrics } from '@/hooks/use-specialist-detailed-metrics'
import { DateRangePicker } from '@/components/ui/date-range-picker'
import { today, startOfMonth, endOfMonth, getLocalTimeZone, type CalendarDate } from '@internationalized/date'

// Tipo para RangeValue (não exportado pelo @internationalized/date)
type RangeValue<T> = {
  start: T
  end: T
} | null
import { Skeleton } from '@/components/ui/skeleton'
import { StatCard } from '@/components/shared/stat-card'
import { Star, PhoneCall, Users, TrendingUp, ArrowLeft, User, Calendar } from 'lucide-react'
// import { Clock } from 'lucide-react' // Não usado
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts'

export default function SpecialistMetricsPage() {
  const { specialistId } = useParams<{ specialistId: string }>()
  const { user, loading } = useAuth()
  const navigate = useNavigate()

  // Definir o padrão como mês atual
  const now = today(getLocalTimeZone())
  const monthStart = startOfMonth(now)
  const monthEnd = endOfMonth(now)
  const [dateRange, setDateRange] = useState<RangeValue<CalendarDate> | null>({
    start: monthStart,
    end: monthEnd,
  })

  const { data: metrics, isLoading } = useSpecialistDetailedMetrics({
    specialistId: specialistId!,
    dateRange,
  })

  if (loading) return null
  if (!user || user.role !== 'admin') {
    navigate('/login')
    return null
  }

  if (!specialistId) {
    navigate('/admin/metrics')
    return null
  }

  // Preparar dados para gráficos
  const callsChartData = metrics?.callsPerDay
    ? Object.entries(metrics.callsPerDay)
        .map(([date, count]) => ({
          date: new Date(date).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }),
          calls: count,
        }))
        .sort((a, b) => a.date.localeCompare(b.date))
    : []

  const ratingChartData = metrics?.ratingDistribution
    ? [
        { rating: '1', count: metrics.ratingDistribution[0] },
        { rating: '2', count: metrics.ratingDistribution[1] },
        { rating: '3', count: metrics.ratingDistribution[2] },
        { rating: '4', count: metrics.ratingDistribution[3] },
        { rating: '5', count: metrics.ratingDistribution[4] },
      ]
    : []

  return (
    <AppShell role="admin">
      <PageHeader
        title={(metrics?.specialist as any)?.name || 'Métricas do Especialista'}
        description="Análise detalhada de performance"
        action={
          <Button variant="outline" onClick={() => navigate('/admin/metrics')}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Voltar
          </Button>
        }
      />

      <div className="mb-6">
        <div className="w-full sm:w-[300px]">
          <DateRangePicker value={dateRange} onChange={setDateRange} />
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-6">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-32" />
            ))}
          </div>
          <Skeleton className="h-64" />
          <Skeleton className="h-64" />
        </div>
      ) : metrics ? (
        <div className="space-y-6">
          {/* Cards de Métricas */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <StatCard
              title="Total de Calls"
              value={metrics.totalCalls.toString()}
              icon={PhoneCall}
              description="Calls completadas no período"
            />
            <StatCard
              title="Avaliação Média"
              value={metrics.avgRating.toFixed(1)}
              icon={Star}
              description={`${metrics.totalEvaluations} avaliações`}
            />
            <StatCard
              title="Taxa de Comparecimento"
              value={`${metrics.attendanceRate}%`}
              icon={TrendingUp}
              description="Calls realizadas vs agendadas"
            />
            <StatCard
              title="Clientes Ativos"
              value={metrics.activeClients.toString()}
              icon={Users}
              description="Com subscriptions ativas"
            />
          </div>

          {/* Gráficos */}
          <div className="grid grid-cols-1 gap-4 sm:gap-6">
            {/* Calls por Dia */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm sm:text-base">Calls por Dia</CardTitle>
              </CardHeader>
              <CardContent className="p-3 sm:p-6">
                {callsChartData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={200}>
                    <LineChart data={callsChartData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="date" tick={{ fontSize: 10 }} />
                      <YAxis tick={{ fontSize: 10 }} />
                      <Tooltip />
                      <Legend wrapperStyle={{ fontSize: '12px' }} />
                      <Line
                        type="monotone"
                        dataKey="calls"
                        stroke="hsl(var(--primary))"
                        strokeWidth={2}
                        name="Calls"
                      />
                    </LineChart>
                  </ResponsiveContainer>
                ) : (
                  <p className="text-center text-muted-foreground py-8 text-sm">
                    Nenhum dado disponível para o período selecionado
                  </p>
                )}
              </CardContent>
            </Card>

            {/* Distribuição de Avaliações */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm sm:text-base">Distribuição de Avaliações</CardTitle>
              </CardHeader>
              <CardContent className="p-3 sm:p-6">
                {ratingChartData.some((d) => d.count > 0) ? (
                  <ResponsiveContainer width="100%" height={200}>
                    <BarChart data={ratingChartData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="rating" tick={{ fontSize: 10 }} />
                      <YAxis tick={{ fontSize: 10 }} />
                      <Tooltip />
                      <Legend wrapperStyle={{ fontSize: '12px' }} />
                      <Bar dataKey="count" fill="hsl(var(--primary))" name="Quantidade" />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <p className="text-center text-muted-foreground py-8 text-sm">
                    Nenhuma avaliação disponível
                  </p>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Avaliações */}
          <Card>
            <CardHeader>
              <CardTitle>Avaliações ({metrics.totalEvaluations})</CardTitle>
            </CardHeader>
            <CardContent>
              {metrics.evaluations.length > 0 ? (
                <div className="space-y-4">
                  {metrics.evaluations
                    .sort((a: any, b: any) => new Date(b.evaluatedAt).getTime() - new Date(a.evaluatedAt).getTime())
                    .map((evaluation: any) => {
                      // Debug: verificar dados do cliente
                      const clientName = evaluation.client?.name || 'Cliente não identificado'
                      const clientEmail = evaluation.client?.email || ''
                      
                      return (
                        <div key={evaluation.callId} className="p-4 border rounded-lg space-y-3">
                          {/* Header com rating e data */}
                          <div className="flex flex-col gap-2">
                            <div className="flex items-center gap-2">
                              {[1, 2, 3, 4, 5].map((star) => (
                                <Star
                                  key={star}
                                  className={`h-4 w-4 ${
                                    star <= evaluation.rating
                                      ? 'text-yellow-400 fill-yellow-400'
                                      : 'text-gray-300'
                                  }`}
                                />
                              ))}
                              <Badge variant="outline">{evaluation.rating}/5</Badge>
                            </div>
                            <span className="text-xs text-muted-foreground">
                              Avaliado em {new Date(evaluation.evaluatedAt).toLocaleDateString('pt-BR', {
                                day: '2-digit',
                                month: '2-digit',
                                year: 'numeric',
                              })}
                            </span>
                          </div>

                          {/* Informações do cliente e call */}
                          <div className="grid gap-3 sm:grid-cols-2 pt-2 border-t">
                            <div className="flex items-center gap-2">
                              <User className="h-4 w-4 text-muted-foreground" />
                              <div>
                                <p className="text-xs text-muted-foreground">Cliente</p>
                                <p className="text-sm font-medium">{clientName}</p>
                                {clientEmail && (
                                  <p className="text-xs text-muted-foreground">{clientEmail}</p>
                                )}
                              </div>
                            </div>
                          <div className="flex items-center gap-2">
                            <Calendar className="h-4 w-4 text-muted-foreground" />
                            <div>
                              <p className="text-xs text-muted-foreground">Call realizada em</p>
                              <p className="text-sm font-medium">
                                {new Date(evaluation.completedAt).toLocaleDateString('pt-BR', {
                                  day: '2-digit',
                                  month: '2-digit',
                                  year: 'numeric',
                                })}
                              </p>
                              <p className="text-xs text-muted-foreground">
                                {new Date(evaluation.completedAt).toLocaleTimeString('pt-BR', {
                                  hour: '2-digit',
                                  minute: '2-digit',
                                })}
                              </p>
                            </div>
                          </div>
                        </div>

                          {/* Comentário */}
                          {evaluation.comment && (
                            <div className="pt-2 border-t">
                              <p className="text-sm font-medium mb-1">Comentário:</p>
                              <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                                {evaluation.comment}
                              </p>
                            </div>
                          )}
                        </div>
                      )
                    })}
                </div>
              ) : (
                <p className="text-center text-muted-foreground py-8">
                  Nenhuma avaliação encontrada para o período selecionado
                </p>
              )}
            </CardContent>
          </Card>
        </div>
      ) : (
        <p className="text-center text-muted-foreground py-8">
          Especialista não encontrado
        </p>
      )}
    </AppShell>
  )
}
