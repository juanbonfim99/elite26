import { useAuth } from '@/hooks/use-auth'
import { AppShell } from '@/components/layout/app-shell'
import { PageHeader } from '@/components/shared/page-header'
import { Card, CardContent } from '@/components/ui/card'
import { useNavigate } from 'react-router-dom'

export default function AdminSettingsPage() {
  const { user, loading } = useAuth()
  const navigate = useNavigate()

  if (loading) return null
  if (!user || user.role !== 'admin') {
    navigate('/login')
    return null
  }

  return (
    <AppShell role="admin">
      <PageHeader title="Configurações" description="Configurações do sistema" />
      <Card>
        <CardContent className="py-12 text-center text-muted-foreground">
          🚧 Em desenvolvimento
        </CardContent>
      </Card>
    </AppShell>
  )
}
