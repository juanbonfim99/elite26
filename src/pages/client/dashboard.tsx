import { useAuth } from '@/hooks/use-auth'
import { useSubscriptions } from '@/hooks/use-subscriptions'
import { useCalls } from '@/hooks/use-calls'
import { AppShell } from '@/components/layout/app-shell'
import { PageHeader } from '@/components/shared/page-header'
import { EmptyState } from '@/components/shared/empty-state'
import { SubscriptionCard } from '@/components/subscriptions/subscription-card'
import { CallCard } from '@/components/calls/call-card'
import { Button } from '@/components/ui/button'
import { Calendar, Package } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

export default function ClientDashboard() {
  const { user, loading } = useAuth()
  const navigate = useNavigate()

  // Buscar subscriptions ativas do cliente
  const { data: subscriptions, isLoading: loadingSubscriptions } = useSubscriptions({
    clientId: user?.id,
    status: 'active',
  })

  // Buscar próximas calls do cliente
  const { data: upcomingCalls, isLoading: loadingCalls } = useCalls({
    clientId: user?.id,
  })

  // Filtrar apenas calls futuras (scheduled ou confirmed)
  const futureCalls = upcomingCalls?.filter(
    (call) =>
      (call.status === 'scheduled' || call.status === 'confirmed') &&
      new Date(call.scheduled_at) > new Date()
  )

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

  const handleCallAction = (action: string, callId: string) => {
    console.log('Action:', action, 'Call ID:', callId)
    // TODO: Implementar ações (cancelar, reagendar, avaliar)
  }

  return (
    <AppShell role="client">
      <PageHeader
        title="Dashboard"
        description={`Bem-vindo de volta, ${user.name}!`}
      />

      {/* Subscriptions Section */}
      <div className="mb-8">
        <h2 className="text-xl font-semibold mb-4">Minhas Assinaturas</h2>
        {loadingSubscriptions ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[...Array(2)].map((_, i) => (
              <div
                key={i}
                className="h-48 rounded-lg border bg-card animate-pulse"
              />
            ))}
          </div>
        ) : subscriptions && subscriptions.length > 0 ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {subscriptions.map((subscription) => (
              <SubscriptionCard key={subscription.id} subscription={subscription} />
            ))}
          </div>
        ) : (
          <EmptyState
            icon={Package}
            title="Nenhuma assinatura ativa"
            description="Você ainda não possui assinaturas ativas. Entre em contato com o suporte para ativar sua assinatura."
          />
        )}
      </div>

      {/* Upcoming Calls Section */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold">Próximas Calls</h2>
          {futureCalls && futureCalls.length > 0 && (
            <Button variant="ghost" onClick={() => navigate('/client/calls')}>
              Ver todas
            </Button>
          )}
        </div>

        {loadingCalls ? (
          <div className="space-y-4">
            {[...Array(2)].map((_, i) => (
              <div
                key={i}
                className="h-40 rounded-lg border bg-card animate-pulse"
              />
            ))}
          </div>
        ) : futureCalls && futureCalls.length > 0 ? (
          <div className="space-y-4">
            {futureCalls.slice(0, 5).map((call) => (
              <CallCard
                key={call.id}
                call={call}
                variant="client"
                onAction={handleCallAction}
              />
            ))}
          </div>
        ) : (
          <EmptyState
            icon={Calendar}
            title="Nenhuma call agendada"
            description="Você não tem calls agendadas no momento."
            action={{
              label: 'Agendar Call',
              onClick: () => navigate('/client/schedule'),
            }}
          />
        )}
      </div>
    </AppShell>
  )
}
