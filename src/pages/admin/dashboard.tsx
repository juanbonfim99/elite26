import { useAuth } from '@/hooks/use-auth'
import { AppShell } from '@/components/layout/app-shell'
import { PageHeader } from '@/components/shared/page-header'
import { StatCard } from '@/components/shared/stat-card'
import { Button } from '@/components/ui/button'
import { Calendar, Users, Star, TrendingUp, UserPlus } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

export default function AdminDashboard() {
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
            <Button variant="outline">
              <UserPlus className="mr-2 h-4 w-4" />
              Novo Cliente
            </Button>
            <Button>
              <UserPlus className="mr-2 h-4 w-4" />
              Novo Especialista
            </Button>
          </div>
        }
      />

      {/* Global Metrics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-8">
        <StatCard
          title="Calls Este Mês"
          value={0}
          icon={Calendar}
        />
        <StatCard
          title="Clientes Ativos"
          value={0}
          icon={Users}
        />
        <StatCard
          title="CSAT Médio"
          value="0.0"
          icon={Star}
        />
        <StatCard
          title="Taxa No-Show"
          value="0%"
          icon={TrendingUp}
        />
      </div>

      {/* Recent Activity */}
      <div>
        <h2 className="text-xl font-semibold mb-4">Atividade Recente</h2>
        <div className="rounded-lg border bg-card p-8 text-center text-muted-foreground">
          <p>Nenhuma atividade recente</p>
        </div>
      </div>
    </AppShell>
  )
}
