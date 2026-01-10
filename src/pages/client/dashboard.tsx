import { useState, useMemo } from 'react'
import { useAuth } from '@/hooks/use-auth'
import { useSubscriptions } from '@/hooks/use-subscriptions'
import { useCalls } from '@/hooks/use-calls'
import { AppShell } from '@/components/layout/app-shell'
import { PageHeader } from '@/components/shared/page-header'
import { EmptyState } from '@/components/shared/empty-state'
import { SubscriptionCard } from '@/components/subscriptions/subscription-card'
import { CallCard } from '@/components/calls/call-card'
import { CancelCallModal } from '@/components/calls/cancel-call-modal'
import { RescheduleCallModal } from '@/components/calls/reschedule-call-modal'
import { EvaluateCallModal } from '@/components/calls/evaluate-call-modal'
import { Button } from '@/components/ui/button'
import { Calendar, Package, Clock, History } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import type { Call } from '@/types'

export default function ClientDashboard() {
  const { user, loading } = useAuth()
  const navigate = useNavigate()

  const [selectedCall, setSelectedCall] = useState<Call | null>(null)
  const [cancelModalOpen, setCancelModalOpen] = useState(false)
  const [rescheduleModalOpen, setRescheduleModalOpen] = useState(false)
  const [evaluateModalOpen, setEvaluateModalOpen] = useState(false)

  // Buscar subscriptions ativas do cliente
  const { data: subscriptions, isLoading: loadingSubscriptions } = useSubscriptions({
    clientId: user?.id,
    status: 'active',
  })

  // Buscar todas as calls do cliente
  const { data: allCalls, isLoading: loadingCalls } = useCalls({
    clientId: user?.id,
  })

  // Separar calls em próximas e anteriores
  const { upcomingCalls, pastCalls, callsWithNumbers } = useMemo(() => {
    if (!allCalls) return { upcomingCalls: [], pastCalls: [], callsWithNumbers: [] }

    const now = new Date()
    
    // Separar em upcoming (agendadas/confirmadas futuras) e past (completadas/canceladas ou passadas)
    const upcoming = allCalls.filter(
      (call) =>
        (call.status === 'scheduled' || call.status === 'confirmed') &&
        new Date(call.scheduled_at) > now
    )
    
    const past = allCalls.filter(
      (call) =>
        call.status === 'completed' ||
        call.status === 'cancelled' ||
        call.status === 'no_show' ||
        ((call.status === 'scheduled' || call.status === 'confirmed') &&
          new Date(call.scheduled_at) <= now)
    )

    // Calcular números das calls
    const callsBySubscription = new Map<string, Call[]>()
    allCalls.forEach((call) => {
      const subId = call.subscription_id
      if (!callsBySubscription.has(subId)) {
        callsBySubscription.set(subId, [])
      }
      callsBySubscription.get(subId)!.push(call)
    })

    const withNumbers = allCalls.map((call) => {
      const subscriptionCalls = callsBySubscription.get(call.subscription_id) || []
      const sortedCalls = [...subscriptionCalls].sort(
        (a, b) => new Date(a.created_at!).getTime() - new Date(b.created_at!).getTime()
      )
      const callNumber = sortedCalls.findIndex((c) => c.id === call.id) + 1

      return { call, callNumber }
    })

    return {
      upcomingCalls: upcoming,
      pastCalls: past.sort((a, b) => new Date(b.scheduled_at).getTime() - new Date(a.scheduled_at).getTime()),
      callsWithNumbers: withNumbers,
    }
  }, [allCalls])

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
    console.log('🎯 Dashboard - handleCallAction:', { action, callId })
    const call = allCalls?.find((c) => c.id === callId)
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
    } else if (action === 'evaluate') {
      console.log('⭐ Abrindo modal de avaliação...')
      setEvaluateModalOpen(true)
    }
  }

  const getCallNumber = (callId: string) => {
    return callsWithNumbers.find((c) => c.call.id === callId)?.callNumber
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
      <div className="mb-8">
        <div className="flex items-center gap-2 mb-4">
          <Clock className="h-5 w-5 text-primary" />
          <h2 className="text-xl font-semibold">Próximas Calls</h2>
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
        ) : upcomingCalls && upcomingCalls.length > 0 ? (
          <div className="space-y-4">
            {upcomingCalls.slice(0, 3).map((call) => (
              <CallCard
                key={call.id}
                call={call}
                variant="client"
                onAction={handleCallAction}
                callNumber={getCallNumber(call.id)}
              />
            ))}
            {upcomingCalls.length > 3 && (
              <Button
                variant="outline"
                className="w-full"
                onClick={() => navigate('/client/calls')}
              >
                Ver todas as calls agendadas ({upcomingCalls.length})
              </Button>
            )}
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

      {/* Past Calls Section */}
      <div>
        <div className="flex items-center gap-2 mb-4">
          <History className="h-5 w-5 text-muted-foreground" />
          <h2 className="text-xl font-semibold">Calls Anteriores</h2>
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
        ) : pastCalls && pastCalls.length > 0 ? (
          <div className="space-y-4">
            {pastCalls.slice(0, 3).map((call) => (
              <CallCard
                key={call.id}
                call={call}
                variant="client"
                onAction={handleCallAction}
                callNumber={getCallNumber(call.id)}
              />
            ))}
            {pastCalls.length > 3 && (
              <Button
                variant="outline"
                className="w-full"
                onClick={() => navigate('/client/calls')}
              >
                Ver todas as calls anteriores ({pastCalls.length})
              </Button>
            )}
          </div>
        ) : (
          <EmptyState
            icon={History}
            title="Nenhuma call anterior"
            description="Você ainda não realizou nenhuma call."
          />
        )}
      </div>

      {/* Modals */}
      <CancelCallModal
        call={selectedCall}
        open={cancelModalOpen}
        onOpenChange={setCancelModalOpen}
        cancelledBy="client"
      />

      <RescheduleCallModal
        call={selectedCall}
        open={rescheduleModalOpen}
        onOpenChange={setRescheduleModalOpen}
      />

      <EvaluateCallModal
        call={selectedCall}
        open={evaluateModalOpen}
        onOpenChange={setEvaluateModalOpen}
      />
    </AppShell>
  )
}
