import { useAuth } from '@/hooks/use-auth'
import { AppShell } from '@/components/layout/app-shell'
import { PageHeader } from '@/components/shared/page-header'
import { Card, CardContent } from '@/components/ui/card'
import { useNavigate } from 'react-router-dom'

export default function ClientSchedulePage() {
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
        title="Agendar Call"
        description="Escolha uma data e horário para sua call"
      />

      <Card>
        <CardContent className="py-12 text-center">
          <p className="text-muted-foreground">
            🚧 Booking flow em desenvolvimento (FASE 4)
          </p>
          <p className="text-sm text-muted-foreground mt-2">
            Em breve você poderá agendar suas calls aqui
          </p>
        </CardContent>
      </Card>

      {/* TODO: Implementar booking flow completo (FASE 4) */}
    </AppShell>
  )
}
