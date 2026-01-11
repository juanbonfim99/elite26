import { useAuth } from '@/hooks/use-auth'
import { AppShell } from '@/components/layout/app-shell'
import { PageHeader } from '@/components/shared/page-header'
import { StatCard } from '@/components/shared/stat-card'
import { EmptyState } from '@/components/shared/empty-state'
import { Calendar, CheckCircle, Star } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

export default function SpecialistDashboard() {
  const { user, loading } = useAuth()
  const navigate = useNavigate()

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
        title="Dashboard"
        description={`Bem-vindo de volta, ${user.name}!`}
      />

      {/* Metrics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-8">
        <StatCard
          title="Calls Hoje"
          value={0}
          icon={Calendar}
        />
        <StatCard
          title="Calls Esta Semana"
          value={0}
          icon={Calendar}
        />
        <StatCard
          title="Taxa de Comparecimento"
          value="0%"
          icon={CheckCircle}
        />
        <StatCard
          title="Avaliação Média"
          value="0.0"
          icon={Star}
        />
      </div>

      {/* Today's Calls */}
      <div>
        <h2 className="text-xl font-semibold mb-4">Calls de Hoje</h2>
        <EmptyState
          icon={Calendar}
          title="Nenhuma call agendada hoje"
          description="Você não tem calls agendadas para hoje."
        />
      </div>
    </AppShell>
  )
}
