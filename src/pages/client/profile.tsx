import { useAuth } from '@/hooks/use-auth'
import { useNavigate } from 'react-router-dom'
import { AppShell } from '@/components/layout/app-shell'
import { PageHeader } from '@/components/shared/page-header'
import { ProfileSettings } from '@/components/settings/profile-settings'

export default function ClientProfilePage() {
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
        title="Meu Perfil"
        description="Gerencie suas informações pessoais e configurações"
      />

      <ProfileSettings user={user} />
    </AppShell>
  )
}
