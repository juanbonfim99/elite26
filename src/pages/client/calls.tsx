import { useAuth } from '@/hooks/use-auth'
import { useCalls } from '@/hooks/use-calls'
import { AppShell } from '@/components/layout/app-shell'
import { PageHeader } from '@/components/shared/page-header'
import { EmptyState } from '@/components/shared/empty-state'
import { CallCard } from '@/components/calls/call-card'
import { Calendar } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

export default function ClientCallsPage() {
  const { user, loading } = useAuth()
  const navigate = useNavigate()

  const { data: calls, isLoading } = useCalls({
    clientId: user?.id,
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

  if (!user || user.role !== 'client') {
    navigate('/login')
    return null
  }

  const handleCallAction = (action: string, callId: string) => {
    console.log('Action:', action, 'Call ID:', callId)
    // TODO: Implementar ações
  }

  return (
    <AppShell role="client">
      <PageHeader title="Minhas Calls" description="Histórico completo de calls" />

      {isLoading ? (
        <div className="space-y-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-40 rounded-lg border bg-card animate-pulse" />
          ))}
        </div>
      ) : calls && calls.length > 0 ? (
        <div className="space-y-4">
          {calls.map((call) => (
            <CallCard key={call.id} call={call} variant="client" onAction={handleCallAction} />
          ))}
        </div>
      ) : (
        <EmptyState
          icon={Calendar}
          title="Nenhuma call encontrada"
          description="Você ainda não tem calls agendadas."
        />
      )}
    </AppShell>
  )
}
