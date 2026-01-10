import { useState } from 'react'
import { useAuth } from '@/hooks/use-auth'
import { useCalls } from '@/hooks/use-calls'
import { AppShell } from '@/components/layout/app-shell'
import { PageHeader } from '@/components/shared/page-header'
import { CallCard } from '@/components/calls/call-card'
import { CancelCallModal } from '@/components/calls/cancel-call-modal'
import { RescheduleCallModal } from '@/components/calls/reschedule-call-modal'
import { EmptyState } from '@/components/shared/empty-state'
import { Calendar as CalendarIcon } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import type { Call } from '@/types'

export default function SpecialistCallsPage() {
  const { user, loading } = useAuth()
  const navigate = useNavigate()

  const [selectedCall, setSelectedCall] = useState<Call | null>(null)
  const [cancelModalOpen, setCancelModalOpen] = useState(false)
  const [rescheduleModalOpen, setRescheduleModalOpen] = useState(false)

  const { data: calls, isLoading } = useCalls({
    specialistId: user?.id,
  })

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
        title="Minhas Calls"
        description="Gerencie suas consultorias"
      />

      {isLoading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-32 bg-muted animate-pulse rounded-lg" />
          ))}
        </div>
      ) : calls && calls.length > 0 ? (
        <div className="space-y-4">
          {calls.map((call) => (
            <CallCard 
              key={call.id} 
              call={call} 
              variant="specialist" 
              onAction={handleAction}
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
        cancelledBy="specialist"
      />

      <RescheduleCallModal
        call={selectedCall}
        open={rescheduleModalOpen}
        onOpenChange={setRescheduleModalOpen}
      />
    </AppShell>
  )
}
