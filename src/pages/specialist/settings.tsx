import { useState } from 'react'
import { useAuth } from '@/hooks/use-auth'
import { useNavigate } from 'react-router-dom'
import { AppShell } from '@/components/layout/app-shell'
import { PageHeader } from '@/components/shared/page-header'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { ProfileSettings } from '@/components/settings/profile-settings'
import { GoogleCalendarSettings } from '@/components/settings/google-calendar-settings'
import { User, Calendar } from 'lucide-react'
import { cn } from '@/lib/utils'

type Tab = 'profile' | 'calendar'

export default function SpecialistSettingsPage() {
  const { user, loading } = useAuth()
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState<Tab>('profile')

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

  const tabs = [
    { id: 'profile' as Tab, label: 'Meu Perfil', icon: User },
    { id: 'calendar' as Tab, label: 'Google Calendar', icon: Calendar },
  ]

  return (
    <AppShell role="specialist">
      <PageHeader
        title="Configurações"
        description="Gerencie suas preferências e integrações"
      />

      {/* Tabs */}
      <Card className="mb-6">
        <CardContent className="p-0">
          <div className="flex border-b">
            {tabs.map((tab) => {
              const Icon = tab.icon
              return (
                <Button
                  key={tab.id}
                  variant="ghost"
                  onClick={() => setActiveTab(tab.id)}
                  className={cn(
                    'flex-1 rounded-none border-b-2 py-4',
                    activeTab === tab.id
                      ? 'border-primary text-primary'
                      : 'border-transparent text-muted-foreground hover:text-foreground'
                  )}
                >
                  <Icon className="mr-2 h-5 w-5" />
                  {tab.label}
                </Button>
              )
            })}
          </div>
        </CardContent>
      </Card>

      {/* Tab Content */}
      {activeTab === 'profile' && <ProfileSettings user={user} />}
      {activeTab === 'calendar' && <GoogleCalendarSettings user={user} />}
    </AppShell>
  )
}
