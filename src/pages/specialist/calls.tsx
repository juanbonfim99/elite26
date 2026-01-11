import { useState, useMemo } from 'react'
import { format, startOfDay, endOfDay, startOfWeek, endOfWeek, isToday, isTomorrow, isThisWeek } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { useAuth } from '@/hooks/use-auth'
import { useCalls } from '@/hooks/use-calls'
import { AppShell } from '@/components/layout/app-shell'
import { PageHeader } from '@/components/shared/page-header'
import { CallCard } from '@/components/calls/call-card'
import { CallNotesModal } from '@/components/calls/call-notes-modal'
import { CallDetailModal } from '@/components/calls/call-detail-modal'
import { CompleteCallModal } from '@/components/calls/complete-call-modal'
import { CancelCallModal } from '@/components/calls/cancel-call-modal'
import { RescheduleCallModal } from '@/components/calls/reschedule-call-modal'
import { AdvancedSearch, type SearchFilters } from '@/components/shared/advanced-search'
import { StatCard } from '@/components/shared/stat-card'
import { EmptyState } from '@/components/shared/empty-state'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Calendar as CalendarIcon,
  Clock,
  AlertCircle,
  TrendingUp,
  Settings,
  Filter,
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import type { Call } from '@/types'
import { parseDate, getLocalTimeZone } from '@internationalized/date'

export default function SpecialistCallsPage() {
  const { user, loading } = useAuth()
  const navigate = useNavigate()

  const [selectedCall, setSelectedCall] = useState<Call | null>(null)
  const [cancelModalOpen, setCancelModalOpen] = useState(false)
  const [rescheduleModalOpen, setRescheduleModalOpen] = useState(false)
  const [callNotesModalOpen, setCallNotesModalOpen] = useState(false)
  const [callDetailModalOpen, setCallDetailModalOpen] = useState(false)
  const [completeCallModalOpen, setCompleteCallModalOpen] = useState(false)

  // Estados para central de controle
  const [advancedFilters, setAdvancedFilters] = useState<SearchFilters>({})
  const [advancedSearchOpen, setAdvancedSearchOpen] = useState(false)
  const [viewMode, setViewMode] = useState<'list' | 'grouped'>('list')

  // Verificar se há filtros ativos
  const hasActiveFilters = useMemo(() => {
    return Object.keys(advancedFilters).some(key => {
      const value = advancedFilters[key as keyof SearchFilters]
      if (Array.isArray(value)) return value.length > 0
      if (key === 'dateRange' && value) {
        const range = value as any
        return range?.start || range?.end
      }
      return value !== undefined && value !== ''
    })
  }, [advancedFilters])

  const { data: calls, isLoading } = useCalls({
    specialistId: user?.id,
  })

  // Estatísticas calculadas
  const stats = useMemo(() => {
    if (!calls) return null

    const now = new Date()
    const today = {
      start: startOfDay(now),
      end: endOfDay(now)
    }
    const thisWeek = {
      start: startOfWeek(now, { weekStartsOn: 1 }),
      end: endOfWeek(now, { weekStartsOn: 1 })
    }

    const todayCalls = calls.filter(call => {
      const callDate = new Date(call.scheduled_at)
      return callDate >= today.start && callDate <= today.end
    })

    const weekCalls = calls.filter(call => {
      const callDate = new Date(call.scheduled_at)
      return callDate >= thisWeek.start && callDate <= thisWeek.end
    })

    const pendingCalls = calls.filter(call =>
      call.status === 'scheduled' || call.status === 'confirmed'
    )

    const completedToday = todayCalls.filter(call => call.status === 'completed').length
    const scheduledToday = todayCalls.filter(call =>
      call.status === 'scheduled' || call.status === 'confirmed'
    ).length

    const overdueCalls = calls.filter(call =>
      (call.status === 'scheduled' || call.status === 'confirmed') &&
      new Date(call.scheduled_at) < now
    )

    return {
      totalCalls: calls.length,
      todayCalls: todayCalls.length,
      weekCalls: weekCalls.length,
      pendingCalls: pendingCalls.length,
      completedToday,
      scheduledToday,
      overdueCalls: overdueCalls.length,
    }
  }, [calls])

  // Filtrar calls baseado nos filtros avançados
  const filteredCalls = useMemo(() => {
    if (!calls) return []

    let filtered = calls

    // Filtros avançados
    if (advancedFilters.searchQuery) {
      const query = advancedFilters.searchQuery.toLowerCase()
      filtered = filtered.filter(call =>
        call.participant_name.toLowerCase().includes(query) ||
        call.participant_email.toLowerCase().includes(query) ||
        call.topic?.toLowerCase().includes(query) ||
        call.subscription?.client?.name.toLowerCase().includes(query)
      )
    }

    if (advancedFilters.status?.length) {
      filtered = filtered.filter(call => advancedFilters.status!.includes(call.status))
    }

    if (advancedFilters.dateRange) {
      filtered = filtered.filter(call => {
        const callDate = new Date(call.scheduled_at)
        const callCalendarDate = parseDate(callDate.toISOString().split('T')[0])
        const start = advancedFilters.dateRange!.start
        const end = advancedFilters.dateRange!.end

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
    }

    if (advancedFilters.timeRange) {
      filtered = filtered.filter(call => {
        const callTime = format(new Date(call.scheduled_at), 'HH:mm')
        return callTime >= advancedFilters.timeRange!.start &&
               callTime <= advancedFilters.timeRange!.end
      })
    }

    if (advancedFilters.productTypes?.length) {
      filtered = filtered.filter(call =>
        advancedFilters.productTypes!.includes(call.subscription?.product?.type!)
      )
    }

    return filtered
  }, [calls, advancedFilters])

  // Agrupar calls por data/status
  const groupedCalls = useMemo(() => {
    const groups: Record<string, Call[]> = {}

    filteredCalls.forEach(call => {
      let groupKey = ''

      if (viewMode === 'grouped') {
        const callDate = new Date(call.scheduled_at)
        if (isToday(callDate)) {
          groupKey = 'Hoje'
        } else if (isTomorrow(callDate)) {
          groupKey = 'Amanhã'
        } else if (isThisWeek(callDate)) {
          groupKey = 'Esta Semana'
        } else {
          groupKey = format(callDate, "EEEE, d 'de' MMMM", { locale: ptBR })
        }
      } else {
        // Agrupar por status
        const statusLabels = {
          scheduled: 'Agendadas',
          confirmed: 'Confirmadas',
          completed: 'Concluídas',
          cancelled: 'Canceladas',
          no_show: 'Faltaram'
        }
        groupKey = statusLabels[call.status] || 'Outros'
      }

      if (!groups[groupKey]) {
        groups[groupKey] = []
      }
      groups[groupKey].push(call)
    })

    // Ordenar calls dentro de cada grupo por data/hora
    Object.keys(groups).forEach(key => {
      groups[key].sort((a, b) =>
        new Date(a.scheduled_at).getTime() - new Date(b.scheduled_at).getTime()
      )
    })

    return groups
  }, [filteredCalls, viewMode])

  const handleAction = (action: string, callId: string) => {
    console.log('🔥 SpecialistCallsPage - handleAction chamado:', { action, callId })
    const call = calls?.find((c) => c.id === callId)
    if (!call) {
      console.error('❌ Call não encontrada:', callId)
      return
    }

    console.log('✅ Call encontrada:', call)
    setSelectedCall(call)

    if (action === 'cancel') {
      console.log('🚫 Abrindo modal de cancelamento...')
      setCancelModalOpen(true)
    } else if (action === 'reschedule') {
      console.log('🔄 Abrindo modal de reagendamento...')
      setRescheduleModalOpen(true)
    } else if (action === 'notes') {
      console.log('📝 Abrindo modal de notas...')
      setCallNotesModalOpen(true)
    } else if (action === 'complete') {
      console.log('✅ Abrindo modal de completar call...')
      setCompleteCallModalOpen(true)
    }
  }

  // Auth check
  if (loading) return null
  if (!user || user.role !== 'specialist') {
    navigate('/login')
    return null
  }

  return (
    <AppShell role="specialist">
      <PageHeader
        title="Central de Calls"
        description="Gerencie e controle todas as suas consultorias"
      />

      {isLoading ? (
        <div className="space-y-6">
          {/* Loading stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-24 bg-muted animate-pulse rounded-lg" />
            ))}
          </div>
          {/* Loading calls */}
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-32 bg-muted animate-pulse rounded-lg" />
            ))}
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Estatísticas */}
          {stats && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <StatCard
                title="Calls Hoje"
                value={`${stats.completedToday}/${stats.todayCalls}`}
                icon={CalendarIcon}
                description={`${stats.scheduledToday} pendentes`}
              />
              <StatCard
                title="Esta Semana"
                value={stats.weekCalls}
                icon={Clock}
                description="Total agendadas"
              />
              <StatCard
                title="Pendentes"
                value={stats.pendingCalls}
                icon={AlertCircle}
                description="Aguardando"
              />
              <StatCard
                title="Atrasadas"
                value={stats.overdueCalls}
                icon={TrendingUp}
                description="Precisam atenção"
                className={stats.overdueCalls > 0 ? "border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-950/10" : ""}
              />
            </div>
          )}

          {/* Controles */}
          <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setAdvancedSearchOpen(true)}
                className="flex items-center gap-2"
              >
                <Settings className="h-4 w-4" />
                Busca Avançada
                {hasActiveFilters && (
                  <Filter className="h-3 w-3 text-primary" />
                )}
              </Button>

              <div className="flex items-center gap-1 border rounded-md p-1">
                <Button
                  variant={viewMode === 'list' ? 'default' : 'ghost'}
                  size="sm"
                  onClick={() => setViewMode('list')}
                  className="h-7 px-3 text-xs"
                >
                  Lista
                </Button>
                <Button
                  variant={viewMode === 'grouped' ? 'default' : 'ghost'}
                  size="sm"
                  onClick={() => setViewMode('grouped')}
                  className="h-7 px-3 text-xs"
                >
                  Agrupado
                </Button>
              </div>
            </div>

            <div className="text-sm text-muted-foreground">
              {filteredCalls.length} de {calls?.length || 0} calls
            </div>
          </div>

          {/* Busca Avançada */}
          <AdvancedSearch
            filters={advancedFilters}
            onFiltersChange={setAdvancedFilters}
            onReset={() => setAdvancedFilters({})}
            open={advancedSearchOpen}
            onOpenChange={setAdvancedSearchOpen}
          />

          {/* Calls */}
          {filteredCalls.length > 0 ? (
            viewMode === 'list' ? (
              // Visualização em lista
              <div className="space-y-4">
                {filteredCalls.map((call) => (
                  <CallCard
                    key={call.id}
                    call={call}
                    variant="specialist"
                    onAction={handleAction}
                    onClick={() => {
                      setSelectedCall(call)
                      setCallDetailModalOpen(true)
                    }}
                  />
                ))}
              </div>
            ) : (
              // Visualização agrupada
              <div className="space-y-6">
                {Object.entries(groupedCalls).map(([groupName, groupCalls]) => (
                  <div key={groupName} className="space-y-3">
                    <div className="flex items-center gap-2">
                      <h3 className="text-lg font-semibold">{groupName}</h3>
                      <Badge variant="secondary" className="text-xs">
                        {groupCalls.length}
                      </Badge>
                    </div>
                    <div className="space-y-3">
                      {groupCalls.map((call) => (
                        <CallCard
                          key={call.id}
                          call={call}
                          variant="specialist"
                          onAction={handleAction}
                          onClick={() => {
                            setSelectedCall(call)
                            setCallDetailModalOpen(true)
                          }}
                        />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )
          ) : (
            <EmptyState
              icon={CalendarIcon}
              title="Nenhuma call encontrada"
              description={
                Object.keys(advancedFilters).length > 0
                  ? "Tente ajustar os filtros de busca"
                  : "Você ainda não tem consultorias agendadas"
              }
            />
          )}
        </div>
      )}

      {/* Modals */}
      <CancelCallModal
        call={selectedCall}
        open={cancelModalOpen}
        onOpenChange={setCancelModalOpen}
        cancelledBy="specialist"
      />

      <RescheduleCallModal
        call={selectedCall}
        open={rescheduleModalOpen}
        onOpenChange={setRescheduleModalOpen}
      />

      {/* Modal de Detalhes da Call */}
      <CallDetailModal
        call={selectedCall}
        open={callDetailModalOpen}
        onOpenChange={setCallDetailModalOpen}
      />

      {/* Modal de Notas da Call */}
      <CallNotesModal
        call={selectedCall}
        open={callNotesModalOpen}
        onOpenChange={setCallNotesModalOpen}
      />

      {/* Modal de Completar Call */}
      <CompleteCallModal
        call={selectedCall}
        open={completeCallModalOpen}
        onOpenChange={setCompleteCallModalOpen}
      />
    </AppShell>
  )
}
