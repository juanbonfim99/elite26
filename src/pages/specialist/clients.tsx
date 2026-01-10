import { useAuth } from '@/hooks/use-auth'
import { AppShell } from '@/components/layout/app-shell'
import { PageHeader } from '@/components/shared/page-header'
import { Card, CardContent } from '@/components/ui/card'
import { useNavigate } from 'react-router-dom'

export default function SpecialistClientsPage() {
  const { user, loading } = useAuth()
  const navigate = useNavigate()

  if (loading) return null
  if (!user || user.role !== 'specialist') {
    navigate('/login')
    return null
  }

  return (
    <AppShell role="specialist">
      <PageHeader title="Meus Clientes" description="Gerencie sua carteira de clientes" />
      <Card>
        <CardContent className="py-12 text-center text-muted-foreground">
          🚧 Em desenvolvimento (FASE 7)
        </CardContent>
      </Card>
    </AppShell>
  )
}
