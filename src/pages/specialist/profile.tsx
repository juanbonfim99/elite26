import { useAuth } from '@/hooks/use-auth'
import { AppShell } from '@/components/layout/app-shell'
import { PageHeader } from '@/components/shared/page-header'
import { Card, CardContent } from '@/components/ui/card'
import { useNavigate } from 'react-router-dom'

export default function SpecialistProfilePage() {
  const { user, loading } = useAuth()
  const navigate = useNavigate()

  if (loading) return null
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
      <PageHeader title="Meu Perfil" description="Gerencie suas informações" />
      <Card>
        <CardContent className="py-12 text-center text-muted-foreground">
          🚧 Em desenvolvimento
        </CardContent>
      </Card>
    </AppShell>
  )
}
