import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { ConfirmModal } from '@/components/shared/confirm-modal'
import { Calendar, Link2, CheckCircle2, Loader2 } from 'lucide-react'
import { useGoogleOAuth } from '@/hooks/use-google-oauth'
import { useAuth } from '@/hooks/use-auth'
import { toast } from 'sonner'
import type { User } from '@/types'

interface GoogleCalendarSettingsProps {
  user: User
}

export function GoogleCalendarSettings({ user }: GoogleCalendarSettingsProps) {
  const { generateAuthUrl, disconnectCalendar } = useGoogleOAuth()
  const { refetchUser } = useAuth()
  const [disconnectModalOpen, setDisconnectModalOpen] = useState(false)

  const isConnected = !!user?.google_calendar_id

  const handleConnect = () => {
    try {
      const authUrl = generateAuthUrl(user.id)
      window.location.href = authUrl
    } catch (error) {
      console.error('Error generating auth URL:', error)
      toast.error('Erro ao conectar', {
        description: 'Verifique as configurações do Google OAuth',
      })
    }
  }

  const handleDisconnect = async () => {
    try {
      await disconnectCalendar.mutateAsync(user.id)
      await refetchUser()
      toast.success('Google Calendar desconectado')
      setDisconnectModalOpen(false)
    } catch (error) {
      console.error('Error disconnecting:', error)
      toast.error('Erro ao desconectar')
    }
  }

  return (
    <>
      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-primary/10 p-3">
              <Calendar className="h-6 w-6 text-primary" />
            </div>
            <div>
              <CardTitle>Integração com Google Calendar</CardTitle>
              <CardDescription>
                Sincronize suas calls automaticamente com seu calendário
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Status Card */}
          <div className={`rounded-lg border-2 p-6 ${
            isConnected 
              ? 'border-green-200 bg-green-50 dark:border-green-900 dark:bg-green-950' 
              : 'border-dashed border-muted bg-muted/30'
          }`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className={`rounded-full p-3 ${
                  isConnected ? 'bg-green-500' : 'bg-muted'
                }`}>
                  {isConnected ? (
                    <CheckCircle2 className="h-6 w-6 text-white" />
                  ) : (
                    <Link2 className="h-6 w-6 text-muted-foreground" />
                  )}
                </div>
                <div>
                  <h3 className="font-semibold">
                    {isConnected ? 'Google Calendar Conectado' : 'Não Conectado'}
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    {isConnected 
                      ? 'Suas calls são sincronizadas automaticamente' 
                      : 'Conecte para sincronizar suas calls'
                    }
                  </p>
                  {isConnected && user.google_calendar_id && (
                    <p className="text-xs text-muted-foreground mt-1">
                      Calendar ID: {user.google_calendar_id.slice(0, 30)}...
                    </p>
                  )}
                </div>
              </div>
              <div>
                {isConnected ? (
                  <Button
                    variant="outline"
                    onClick={() => setDisconnectModalOpen(true)}
                    disabled={disconnectCalendar.isPending}
                  >
                    {disconnectCalendar.isPending ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Desconectando...
                      </>
                    ) : (
                      'Desconectar'
                    )}
                  </Button>
                ) : (
                  <Button onClick={handleConnect}>
                    <Link2 className="mr-2 h-4 w-4" />
                    Conectar Google Calendar
                  </Button>
                )}
              </div>
            </div>
          </div>

          {/* Benefícios */}
          <div className="space-y-3">
            <h4 className="font-medium">Benefícios da integração:</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li className="flex items-start gap-2">
                <span className="mt-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-primary/10 text-xs font-medium text-primary">
                  1
                </span>
                <span>Conexão segura via OAuth 2.0 (suas credenciais nunca são expostas)</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-primary/10 text-xs font-medium text-primary">
                  2
                </span>
                <span>Calls criadas automaticamente no seu calendário com todos os detalhes</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-primary/10 text-xs font-medium text-primary">
                  3
                </span>
                <span>Sistema verifica sua disponibilidade real antes de agendar</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-primary/10 text-xs font-medium text-primary">
                  4
                </span>
                <span>Cancelamentos sincronizam automaticamente (evento é removido)</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-primary/10 text-xs font-medium text-primary">
                  5
                </span>
                <span>Lembretes automáticos (email 1 dia antes, popup 30 min antes)</span>
              </li>
            </ul>
          </div>
        </CardContent>
      </Card>

      <ConfirmModal
        open={disconnectModalOpen}
        onOpenChange={setDisconnectModalOpen}
        onConfirm={handleDisconnect}
        variant="warning"
        title="Desconectar Google Calendar?"
        description="Novas calls não serão mais sincronizadas automaticamente. Calls já criadas permanecerão no seu calendário."
        confirmText="Sim, desconectar"
        cancelText="Cancelar"
      />
    </>
  )
}
