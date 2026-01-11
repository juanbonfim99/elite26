// import { useState } from 'react' // Não usado
import { useAuth } from '@/hooks/use-auth'
import { AppShell } from '@/components/layout/app-shell'
import { PageHeader } from '@/components/shared/page-header'
import { StatCard } from '@/components/shared/stat-card'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { CallCard } from '@/components/calls/call-card'
import { useAdminMetrics } from '@/hooks/use-admin-metrics'
import { useCalls } from '@/hooks/use-calls'
import { Calendar, Users, Star, TrendingUp, UserPlus } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { startOfDay, endOfDay, addDays } from 'date-fns'
import { Skeleton } from '@/components/ui/skeleton'

export default function AdminDashboard() {
  const { user, loading } = useAuth()
  const navigate = useNavigate()
  // ON HOLD - não usado atualmente
  // const [createClientModalOpen, setCreateClientModalOpen] = useState(false)
  // const [createSpecialistModalOpen, setCreateSpecialistModalOpen] = useState(false)
  
  const { data: metrics, isLoading: metricsLoading } = useAdminMetrics()
  const { data: upcomingCalls, isLoading: callsLoading } = useCalls({
    status: ['scheduled', 'confirmed'],
    dateRange: {
      start: startOfDay(new Date()),
      end: endOfDay(addDays(new Date(), 7)),
    },
  })

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="text-center">
          <div className="mb-4 inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-primary border-r-transparent"></div>
          <p className="text-sm text-muted-foreground">Carregando...</p>
        </div>
      </div>
    )
  }

  if (!user || user.role !== 'admin') {
    navigate('/login')
    return null
  }

  return (
    <AppShell role="admin">
      <PageHeader
        title="Dashboard Administrativo"
        description={`Bem-vindo, ${user.name}!`}
        action={
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => navigate('/admin/clients')}>
              <UserPlus className="mr-2 h-4 w-4" />
              Novo Cliente
            </Button>
            <Button onClick={() => navigate('/admin/specialists')}>
              <UserPlus className="mr-2 h-4 w-4" />
              Novo Especialista
            </Button>
          </div>
        }
      />

      {/* Global Metrics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-8">
        {metricsLoading ? (
          <>
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-24 w-full" />
          </>
        ) : (
          <>
            <StatCard
              title="Calls Este Mês"
              value={metrics?.callsThisMonth || 0}
              icon={Calendar}
            />
            <StatCard
              title="Clientes Ativos"
              value={metrics?.activeClients || 0}
              icon={Users}
            />
            <StatCard
              title="CSAT Médio"
              value={metrics?.avgRating || '0.0'}
              icon={Star}
            />
            <StatCard
              title="Taxa No-Show"
              value={metrics?.noShowRate || '0%'}
              icon={TrendingUp}
            />
          </>
        )}
      </div>

      {/* Próximas Calls */}
      <div className="mb-8">
        <h2 className="text-xl font-semibold mb-4">Próximas Calls (Esta Semana)</h2>
        {callsLoading ? (
          <div className="space-y-2">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-32 w-full" />
            ))}
          </div>
        ) : upcomingCalls && upcomingCalls.length > 0 ? (
          <div className="space-y-2">
            {upcomingCalls.slice(0, 5).map((call) => (
              <CallCard
                key={call.id}
                call={call}
                variant="admin"
                onClick={() => navigate(`/admin/calls`)}
              />
            ))}
            {upcomingCalls.length > 5 && (
              <Button
                variant="outline"
                className="w-full"
                onClick={() => navigate('/admin/calls')}
              >
                Ver todas as calls ({upcomingCalls.length})
              </Button>
            )}
          </div>
        ) : (
          <Card>
            <CardContent className="py-12 text-center text-muted-foreground">
              <p>Nenhuma call agendada para esta semana</p>
            </CardContent>
          </Card>
        )}
      </div>
    </AppShell>
  )
}
