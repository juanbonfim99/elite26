import { useAuth } from '@/hooks/use-auth'
import { AppShell } from '@/components/layout/app-shell'
import { PageHeader } from '@/components/shared/page-header'
import { EmptyState } from '@/components/shared/empty-state'
import { Button } from '@/components/ui/button'
import { Calendar, Package } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

export default function ClientDashboard() {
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

  if (!user || user.role !== 'client') {
    navigate('/login')
    return null
  }

  return (
    <AppShell role="client">
      <PageHeader
        title="Dashboard"
        description={`Bem-vindo de volta, ${user.name}!`}
        action={
          <Button>
            <Calendar className="mr-2 h-4 w-4" />
            Agendar Call
          </Button>
        }
      />

      {/* Subscriptions Section */}
      <div className="mb-8">
        <h2 className="text-xl font-semibold mb-4">Minhas Assinaturas</h2>
        <EmptyState
          icon={Package}
          title="Nenhuma assinatura ativa"
          description="Você ainda não possui assinaturas ativas. Entre em contato com o suporte para ativar sua assinatura."
        />
      </div>

      {/* Upcoming Calls Section */}
      <div>
        <h2 className="text-xl font-semibold mb-4">Próximas Calls</h2>
        <EmptyState
          icon={Calendar}
          title="Nenhuma call agendada"
          description="Você não tem calls agendadas no momento."
          action={{
            label: 'Agendar Call',
            onClick: () => navigate('/client/schedule'),
          }}
        />
      </div>
    </AppShell>
  )
}
