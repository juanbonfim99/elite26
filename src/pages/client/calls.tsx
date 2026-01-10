import { useState, useMemo } from 'react'
import { useAuth } from '@/hooks/use-auth'
import { useCalls } from '@/hooks/use-calls'
import { AppShell } from '@/components/layout/app-shell'
import { PageHeader } from '@/components/shared/page-header'
import { CallCard } from '@/components/calls/call-card'
import { CancelCallModal } from '@/components/calls/cancel-call-modal'
import { RescheduleCallModal } from '@/components/calls/reschedule-call-modal'
import { EvaluateCallModal } from '@/components/calls/evaluate-call-modal'
import { EmptyState } from '@/components/shared/empty-state'
import { Calendar as CalendarIcon } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import type { Call } from '@/types'

export default function ClientCallsPage() {
  const { user, loading } = useAuth()
  const navigate = useNavigate()

  const [selectedCall, setSelectedCall] = useState<Call | null>(null)
  const [cancelModalOpen, setCancelModalOpen] = useState(false)
  const [rescheduleModalOpen, setRescheduleModalOpen] = useState(false)
  const [evaluateModalOpen, setEvaluateModalOpen] = useState(false)

  const { data: calls, isLoading } = useCalls({
    clientId: user?.id,
  })

  // Calcular número da call em cada subscription
  const callsWithNumbers = useMemo(() => {
    if (!calls) return []
    
    const callsBySubscription = new Map<string, Call[]>()
    
    calls.forEach((call) => {
      const subId = call.subscription_id
      if (!callsBySubscription.has(subId)) {
        callsBySubscription.set(subId, [])
      }
      callsBySubscription.get(subId)!.push(call)
    })
    
    return calls.map((call) => {
      const subscriptionCalls = callsBySubscription.get(call.subscription_id) || []
      const sortedCalls = [...subscriptionCalls].sort((a, b) => 
        new Date(a.created_at!).getTime() - new Date(b.created_at!).getTime()
      )
      const callNumber = sortedCalls.findIndex((c) => c.id === call.id) + 1
      
      return { call, callNumber }
    })
  }, [calls])

  const handleAction = (action: string, callId: string) => {
    console.log('🔥 ClientCallsPage - handleAction chamado:', { action, callId })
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
    } else if (action === 'evaluate') {
      console.log('⭐ Abrindo modal de avaliação...')
      setEvaluateModalOpen(true)
    }
  }

  // Auth check
  if (loading) return null
  if (!user || user.role !== 'client') {
    navigate('/login')
    return null
  }

  return (
    <AppShell role="client">
      <PageHeader
        title="Minhas Calls"
        description="Acompanhe suas consultorias agendadas"
      />

      {isLoading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-32 bg-muted animate-pulse rounded-lg" />
          ))}
        </div>
      ) : callsWithNumbers && callsWithNumbers.length > 0 ? (
        <div className="space-y-4">
          {callsWithNumbers.map(({ call, callNumber }) => (
            <CallCard 
              key={call.id} 
              call={call} 
              variant="client" 
              onAction={handleAction}
              callNumber={callNumber}
            />
          ))}
        </div>
      ) : (
        <EmptyState
          icon={CalendarIcon}
          title="Nenhuma call agendada"
          description="Você ainda não tem consultorias agendadas"
        />
      )}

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
