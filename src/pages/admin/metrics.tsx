import { useState } from 'react'
import { useAuth } from '@/hooks/use-auth'
import { AppShell } from '@/components/layout/app-shell'
import { PageHeader } from '@/components/shared/page-header'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { useSpecialistMetrics } from '@/hooks/use-specialist-metrics'
import { useNavigate } from 'react-router-dom'
import { Star, ArrowRight } from 'lucide-react'
import { Skeleton } from '@/components/ui/skeleton'
import { Button } from '@/components/ui/button'
import { DateRangePicker } from '@/components/ui/date-range-picker'
import { today, startOfMonth, endOfMonth, getLocalTimeZone, type CalendarDate, type RangeValue } from '@internationalized/date'

export default function AdminMetricsPage() {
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
  
  const { data: specialistMetrics, isLoading: metricsLoading } = useSpecialistMetrics({ dateRange })

  if (loading) return null
  if (!user || user.role !== 'admin') {
    navigate('/login')
    return null
  }

  return (
    <AppShell role="admin">
      <PageHeader
        title="Métricas"
        description="Análise e relatórios do sistema"
      />

      <div className="space-y-6">
        {/* Métricas por Especialista */}
        <Card>
          <CardHeader>
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <CardTitle>Métricas por Especialista</CardTitle>
              <div className="w-full sm:w-[300px] min-w-0">
                <DateRangePicker
                  value={dateRange}
                  onChange={setDateRange}
                />
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {metricsLoading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-20 w-full" />
                ))}
              </div>
            ) : specialistMetrics && specialistMetrics.length > 0 ? (
              <div className="space-y-4">
                {specialistMetrics.map((metric) => (
                  <div
                    key={metric.specialistId}
                    className="flex flex-col gap-4 p-4 border rounded-lg hover:bg-muted/50 transition-colors sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex-1 min-w-0">
                      <h3 className="font-medium truncate">{metric.specialistName}</h3>
                      <p className="text-sm text-muted-foreground truncate">{metric.specialistEmail}</p>
                    </div>
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-6">
                      <div className="flex items-center gap-2 sm:gap-6 overflow-x-auto">
                        <div className="text-center flex-shrink-0 min-w-[50px]">
                          <p className="text-xs text-muted-foreground">Calls</p>
                          <p className="text-sm sm:text-lg font-semibold">{metric.totalCalls}</p>
                        </div>
                        <div className="text-center flex-shrink-0 min-w-[70px]">
                          <p className="text-xs text-muted-foreground">Comparecimento</p>
                          <p className="text-sm sm:text-lg font-semibold">{metric.attendanceRate}%</p>
                        </div>
                        <div className="text-center flex-shrink-0 min-w-[70px]">
                          <p className="text-xs text-muted-foreground">Avaliação</p>
                          <div className="flex items-center justify-center gap-1">
                            <Star className="h-3 w-3 text-yellow-400 fill-yellow-400" />
                            <p className="text-sm sm:text-lg font-semibold">{metric.avgRating}</p>
                          </div>
                        </div>
                        <div className="text-center flex-shrink-0 min-w-[50px]">
                          <p className="text-xs text-muted-foreground">Clientes</p>
                          <p className="text-sm sm:text-lg font-semibold">{metric.activeClients}</p>
                        </div>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => navigate(`/admin/metrics/${metric.specialistId}`)}
                        className="w-full sm:w-auto sm:ml-4"
                      >
                        Ver Detalhes
                        <ArrowRight className="ml-2 h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-center text-muted-foreground py-8">
                Nenhuma métrica disponível
              </p>
            )}
          </CardContent>
        </Card>
      </div>
    </AppShell>
  )
}
