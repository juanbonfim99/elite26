import { useState, useMemo, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { useAuth } from '@/hooks/use-auth'
import { useSubscriptions } from '@/hooks/use-subscriptions'
import { useCalls } from '@/hooks/use-calls'
import { AppShell } from '@/components/layout/app-shell'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
// import { CardHeader, CardTitle } from '@/components/ui/card' // Não usado
import { Avatar } from '@/components/shared/avatar'
import { CallCard } from '@/components/calls/call-card'
import { EmptyState } from '@/components/shared/empty-state'
// import { SubscriptionCard } from '@/components/subscriptions/subscription-card' // Não usado
import { CallNotesModal } from '@/components/calls/call-notes-modal'
import { CallDetailModal } from '@/components/calls/call-detail-modal'
import { CompleteCallModal } from '@/components/calls/complete-call-modal'
import { CancelCallModal } from '@/components/calls/cancel-call-modal'
import { RescheduleCallModal } from '@/components/calls/reschedule-call-modal'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { useUpdateSubscriptionNotes } from '@/hooks/use-subscriptions'
import { toast } from 'sonner'
import {
  Phone,
  Mail,
  Package,
  Calendar,
  Star,
  TrendingUp,
  PhoneCall,
  MessageCircle,
  ArrowLeft,
  CalendarPlus,
  StickyNote,
  ChevronRight,
  Building2,
} from 'lucide-react'
// import { cn } from '@/lib/utils' // Não usado
import type { Call } from '@/types'

export default function SpecialistClientDetailPage() {
  const { clientId } = useParams<{ clientId: string }>()
  const { user, loading: authLoading } = useAuth()
  const navigate = useNavigate()

  // Estados para modais de call actions
  const [selectedCall, setSelectedCall] = useState<Call | null>(null)
  const [cancelModalOpen, setCancelModalOpen] = useState(false)
  const [rescheduleModalOpen, setRescheduleModalOpen] = useState(false)
  const [callNotesModalOpen, setCallNotesModalOpen] = useState(false)
  const [callDetailModalOpen, setCallDetailModalOpen] = useState(false)
  const [completeCallModalOpen, setCompleteCallModalOpen] = useState(false)
  
  // Estados para edição de notas inline
  const [isEditingNotes, setIsEditingNotes] = useState(false)
  const [notesValue, setNotesValue] = useState('')
  const updateNotes = useUpdateSubscriptionNotes()

  // Buscar subscriptions ativas do especialista para este cliente
  const { data: subscriptions, isLoading: loadingSubscriptions } = useSubscriptions({
    specialistId: user?.id,
    status: 'active',
  })

  // Buscar todas as calls do especialista
  const { data: allCalls, isLoading: loadingCalls } = useCalls({
    specialistId: user?.id,
  })

  // Filtrar subscriptions e calls deste cliente
  const clientSubscriptions = useMemo(() => {
    if (!subscriptions || !clientId) return []
    return subscriptions.filter((s) => s.client_id === clientId)
  }, [subscriptions, clientId])

  const clientCalls = useMemo(() => {
    if (!allCalls || !clientSubscriptions.length) return []
    return allCalls.filter((c) =>
      clientSubscriptions.some((s) => s.id === c.subscription_id)
    )
  }, [allCalls, clientSubscriptions])

  // Calcular métricas
  const metrics = useMemo(() => {
    if (!clientSubscriptions.length || !clientCalls.length) {
      return {
        completedCalls: 0,
        remainingCalls: clientSubscriptions.reduce((sum, s) => sum + s.remaining_calls, 0),
        averageRating: null,
        attendanceRate: null,
      }
    }

    // Calls completadas (contar apenas calls com status 'completed')
    const completedCallsCount = clientCalls.filter((c) => c.status === 'completed').length

    // Avaliação média
    const evaluatedCalls = clientCalls.filter(
      (c) =>
        c.evaluation &&
        typeof c.evaluation === 'object' &&
        'rating' in c.evaluation
    )

    const averageRating =
      evaluatedCalls.length > 0
        ? (
            evaluatedCalls.reduce(
              (sum, call) => sum + ((call.evaluation as any).rating || 0),
              0
            ) / evaluatedCalls.length
          ).toFixed(1)
        : null

    // Taxa de comparecimento
    const scheduledCalls = clientCalls.filter((c) =>
      ['completed', 'no_show'].includes(c.status)
    )
    const noShows = clientCalls.filter((c) => c.status === 'no_show')
    const attendanceRate =
      scheduledCalls.length > 0
        ? Math.round(
            ((scheduledCalls.length - noShows.length) / scheduledCalls.length) * 100
          )
        : null

    return {
      completedCalls: completedCallsCount,
      remainingCalls: clientSubscriptions.reduce((sum, s) => sum + s.remaining_calls, 0),
      averageRating,
      attendanceRate,
    }
  }, [clientSubscriptions, clientCalls])

  // Filtrar e ordenar calls completas
  const completedCalls = useMemo(() => {
    return clientCalls
      .filter((c) => c.status === 'completed')
      .sort(
        (a, b) =>
          new Date(b.scheduled_at).getTime() - new Date(a.scheduled_at).getTime()
      )
  }, [clientCalls])

  // Filtrar e ordenar próximas calls
  const upcomingCalls = useMemo(() => {
    const now = new Date()
    return clientCalls
      .filter(
        (c) =>
          (c.status === 'scheduled' || c.status === 'confirmed') &&
          new Date(c.scheduled_at) > now
      )
      .sort(
        (a, b) =>
          new Date(a.scheduled_at).getTime() - new Date(b.scheduled_at).getTime()
      )
  }, [clientCalls])

  // Verificar se tem notas do especialista (usar a primeira subscription como referência)
  const primarySubscription = useMemo(() => clientSubscriptions[0], [clientSubscriptions])
  const currentNotes = useMemo(
    () => primarySubscription?.specialist_notes || '',
    [primarySubscription]
  )

  // Sincronizar notas quando subscription mudar (ANTES de qualquer early return)
  // Este useEffect sempre deve ser chamado, independente de ter subscription ou não
  useEffect(() => {
    if (!isEditingNotes && currentNotes !== undefined) {
      setNotesValue(currentNotes)
    }
  }, [currentNotes, isEditingNotes])

  // Handler para ações de calls
  const handleCallAction = (action: string, callId: string) => {
    const call = clientCalls.find((c) => c.id === callId)
    if (!call) return

    setSelectedCall(call)

    if (action === 'cancel') {
      setCancelModalOpen(true)
    } else if (action === 'reschedule') {
      setRescheduleModalOpen(true)
    } else if (action === 'notes') {
      setCallNotesModalOpen(true)
    } else if (action === 'complete') {
      setCompleteCallModalOpen(true)
    }
  }

  const handleCallClick = (call: Call) => {
    setSelectedCall(call)
    setCallDetailModalOpen(true)
  }

  const handleStartEditNotes = () => {
    setNotesValue(currentNotes)
    setIsEditingNotes(true)
  }

  const handleCancelEditNotes = () => {
    setNotesValue(currentNotes)
    setIsEditingNotes(false)
  }

  const handleSaveNotes = async () => {
    if (!primarySubscription) return

    try {
      await updateNotes.mutateAsync({
        subscriptionId: primarySubscription.id,
        specialistNotes: notesValue,
      })

      toast.success('Notas salvas com sucesso!')
      setIsEditingNotes(false)
    } catch (error) {
      console.error('Erro ao salvar notas:', error)
      toast.error('Erro ao salvar notas. Tente novamente.')
    }
  }

  // Auth check (DEPOIS de todos os hooks)
  if (authLoading) return null
  if (!user || user.role !== 'specialist') {
    navigate('/login')
    return null
  }

  // Redirecionar especialistas suspensos
  if (user.status === 'suspended') {
    navigate('/specialist/suspended')
    return null
  }

  const isLoading = loadingSubscriptions || loadingCalls

  if (isLoading) {
    return (
      <AppShell role="specialist">
        <div className="flex h-screen items-center justify-center">
          <div className="text-center">
            <div className="mb-4 inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-primary border-r-transparent"></div>
            <p className="text-sm text-muted-foreground">Carregando...</p>
          </div>
        </div>
      </AppShell>
    )
  }

  const client = clientSubscriptions[0]?.client

  if (!client || !clientSubscriptions.length) {
    return (
      <AppShell role="specialist">
        <div className="mb-6">
          <nav className="flex items-center gap-2 text-sm text-muted-foreground">
            <button
              onClick={() => navigate('/specialist/clients')}
              className="hover:text-foreground transition-colors"
            >
              Clientes
            </button>
            <ChevronRight className="h-4 w-4" />
            <span className="text-foreground font-medium">Cliente não encontrado</span>
          </nav>
        </div>
        <Card className="border-gray-200 bg-white shadow-sm">
          <CardContent className="py-12 text-center">
            <p className="text-muted-foreground mb-4">
              Este cliente não foi encontrado ou não está mais na sua carteira.
            </p>
            <Button onClick={() => navigate('/specialist/clients')} variant="outline">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Voltar para Clientes
            </Button>
          </CardContent>
        </Card>
      </AppShell>
    )
  }

  const totalCalls = clientSubscriptions.reduce((sum, s) => sum + s.total_calls, 0)
  const totalRemainingCalls = clientSubscriptions.reduce((sum, s) => sum + s.remaining_calls, 0)
  const progressPercentage = totalCalls > 0 ? (totalRemainingCalls / totalCalls) * 100 : 0

  return (
    <AppShell role="specialist">
      {/* Breadcrumbs */}
      <div className="mb-6">
        <nav className="flex items-center gap-2 text-sm text-muted-foreground">
          <button
            onClick={() => navigate('/specialist/clients')}
            className="hover:text-foreground transition-colors"
          >
            Clientes
          </button>
          <ChevronRight className="h-4 w-4" />
          <span className="text-foreground font-medium">{client.name}</span>
        </nav>
      </div>

      {/* Header Principal - Estilo HubSpot */}
      <div className="mb-8">
        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
          {/* Informações do Cliente */}
          <div className="flex items-start gap-6">
            <Avatar src={client.avatar_url} name={client.name} size="xl" />
            <div className="space-y-3">
              <div>
                <h1 className="text-3xl font-semibold text-foreground mb-2">{client.name}</h1>
                {client.company_name && (
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Building2 className="h-4 w-4" />
                    <span className="text-sm">{client.company_name}</span>
                  </div>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-6 text-sm">
                {client.email && (
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Mail className="h-4 w-4" />
                    <a
                      href={`mailto:${client.email}`}
                      className="hover:text-foreground transition-colors"
                    >
                      {client.email}
                    </a>
                  </div>
                )}
                {client.phone && (
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Phone className="h-4 w-4" />
                    <a
                      href={`tel:${client.phone}`}
                      className="hover:text-foreground transition-colors"
                    >
                      {client.phone}
                    </a>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Ações Rápidas */}
          <div className="flex flex-wrap items-center gap-2">
            {client.phone && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  const phone = client.phone!.replace(/\D/g, '')
                  window.open(`https://wa.me/55${phone}`, '_blank')
                }}
                className="bg-white hover:bg-gray-50 border-gray-200"
              >
                <MessageCircle className="h-4 w-4 mr-2" />
                WhatsApp
              </Button>
            )}
            {clientSubscriptions.length > 0 && (
              <Button
                size="sm"
                onClick={() => {
                  const firstSubscription = clientSubscriptions[0]
                  navigate(`/schedule?subscriptionId=${firstSubscription.id}`)
                }}
                className="bg-primary hover:bg-primary/90"
              >
                <CalendarPlus className="h-4 w-4 mr-2" />
                Agendar Call
              </Button>
            )}
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate('/specialist/clients')}
              className="text-muted-foreground hover:text-foreground"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Voltar
            </Button>
          </div>
        </div>
      </div>

      <div className="space-y-8">

        {/* Métricas Principais - Estilo HubSpot */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="border-gray-200 bg-white shadow-sm hover:shadow-md transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm font-medium text-muted-foreground">Calls Completas</p>
                <PhoneCall className="h-5 w-5 text-muted-foreground" />
              </div>
              <p className="text-3xl font-semibold text-foreground">{metrics.completedCalls}</p>
            </CardContent>
          </Card>

          <Card className="border-gray-200 bg-white shadow-sm hover:shadow-md transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm font-medium text-muted-foreground">Calls Restantes</p>
                <Phone className="h-5 w-5 text-muted-foreground" />
              </div>
              <p className="text-3xl font-semibold text-foreground">{metrics.remainingCalls}</p>
            </CardContent>
          </Card>

          {metrics.averageRating !== null && (
            <Card className="border-gray-200 bg-white shadow-sm hover:shadow-md transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-sm font-medium text-muted-foreground">Avaliação Média</p>
                  <Star className="h-5 w-5 text-yellow-500 fill-yellow-500" />
                </div>
                <p className="text-3xl font-semibold text-foreground">{metrics.averageRating}</p>
              </CardContent>
            </Card>
          )}

          {metrics.attendanceRate !== null && (
            <Card className="border-gray-200 bg-white shadow-sm hover:shadow-md transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-sm font-medium text-muted-foreground">Comparecimento</p>
                  <TrendingUp className="h-5 w-5 text-muted-foreground" />
                </div>
                <p className="text-3xl font-semibold text-foreground">{metrics.attendanceRate}%</p>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Assinaturas - Estilo HubSpot */}
        <div>
          <h2 className="text-xl font-semibold text-foreground mb-4">
            {clientSubscriptions.length > 1 ? 'Assinaturas' : 'Assinatura'}
          </h2>
          {clientSubscriptions.length > 1 ? (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {clientSubscriptions.map((subscription) => (
                <Card
                  key={subscription.id}
                  className="border-gray-200 bg-white shadow-sm hover:shadow-md transition-shadow"
                >
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                          <Package className="h-5 w-5 text-primary" />
                        </div>
                        <div>
                          <h3 className="font-semibold text-base">{subscription.product?.name}</h3>
                          <p className="text-sm text-muted-foreground mt-1">
                            {format(new Date(subscription.start_date), "d 'de' MMMM 'de' yyyy", {
                              locale: ptBR,
                            })}
                          </p>
                        </div>
                      </div>
                      <Badge
                        variant={subscription.status === 'active' ? 'default' : 'secondary'}
                        className="bg-green-100 text-green-800 border-green-200"
                      >
                        {subscription.status === 'active' ? 'Ativa' : subscription.status}
                      </Badge>
                    </div>
                    <div className="space-y-2 pt-4 border-t border-gray-100">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">Progresso</span>
                        <span className="font-medium">
                          {subscription.total_calls - subscription.remaining_calls} de {subscription.total_calls}
                        </span>
                      </div>
                      <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-primary transition-all"
                          style={{
                            width: `${((subscription.total_calls - subscription.remaining_calls) / subscription.total_calls) * 100}%`,
                          }}
                        />
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {subscription.remaining_calls}{' '}
                        {subscription.remaining_calls === 1 ? 'call restante' : 'calls restantes'}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card className="border-gray-200 bg-white shadow-sm">
              <CardContent className="p-6">
                <div className="flex items-start justify-between mb-6">
                  <div className="flex items-center gap-3">
                    <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center">
                      <Package className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-lg">{clientSubscriptions[0].product?.name}</h3>
                      <p className="text-sm text-muted-foreground mt-1">
                        Início em{' '}
                        {format(new Date(clientSubscriptions[0].start_date), "d 'de' MMMM 'de' yyyy", {
                          locale: ptBR,
                        })}
                      </p>
                    </div>
                  </div>
                  <Badge
                    variant={clientSubscriptions[0].status === 'active' ? 'default' : 'secondary'}
                    className="bg-green-100 text-green-800 border-green-200"
                  >
                    {clientSubscriptions[0].status === 'active' ? 'Ativa' : clientSubscriptions[0].status}
                  </Badge>
                </div>

                <div className="space-y-3 pt-6 border-t border-gray-100">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-foreground">Calls utilizadas</span>
                    <span className="text-sm font-semibold text-foreground">
                      {metrics.completedCalls} de {totalCalls}
                    </span>
                  </div>
                  <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-primary transition-all"
                      style={{ width: `${100 - progressPercentage}%` }}
                    />
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {totalRemainingCalls}{' '}
                    {totalRemainingCalls === 1 ? 'call restante' : 'calls restantes'}
                  </p>
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Próximas Calls - Estilo HubSpot */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-foreground">Próximas Calls</h2>
            {upcomingCalls.length > 0 && (
              <Badge variant="secondary" className="bg-blue-50 text-blue-700 border-blue-200">
                {upcomingCalls.length} {upcomingCalls.length === 1 ? 'call' : 'calls'}
              </Badge>
            )}
          </div>
          {upcomingCalls.length > 0 ? (
            <div className="space-y-3">
              {upcomingCalls.map((call) => (
                <CallCard
                  key={call.id}
                  call={call}
                  variant="specialist"
                  onAction={handleCallAction}
                  onClick={() => handleCallClick(call)}
                />
              ))}
            </div>
          ) : (
            <Card className="border-gray-200 bg-white shadow-sm">
              <CardContent className="py-12">
                <EmptyState
                  icon={Calendar}
                  title="Nenhuma call agendada"
                  description="Este cliente não tem calls agendadas no momento"
                />
              </CardContent>
            </Card>
          )}
        </div>

        {/* Calls Completas - Estilo HubSpot */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-foreground">Calls Completas</h2>
            {completedCalls.length > 0 && (
              <Badge variant="secondary" className="bg-green-50 text-green-700 border-green-200">
                {completedCalls.length} {completedCalls.length === 1 ? 'call' : 'calls'}
              </Badge>
            )}
          </div>
          {completedCalls.length > 0 ? (
            <div className="space-y-3">
              {completedCalls.map((call) => (
                <CallCard
                  key={call.id}
                  call={call}
                  variant="specialist"
                  onAction={handleCallAction}
                  onClick={() => handleCallClick(call)}
                />
              ))}
            </div>
          ) : (
            <Card className="border-gray-200 bg-white shadow-sm">
              <CardContent className="py-12">
                <EmptyState
                  icon={Calendar}
                  title="Nenhuma call completa ainda"
                  description="Este cliente ainda não tem calls completas"
                />
              </CardContent>
            </Card>
          )}
        </div>

        {/* Notas do Cliente - Estilo HubSpot */}
        {primarySubscription && (
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold text-foreground">Notas</h2>
              {!isEditingNotes && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleStartEditNotes}
                  className="bg-white hover:bg-gray-50 border-gray-200"
                >
                  <StickyNote className="h-4 w-4 mr-2" />
                  {currentNotes ? 'Editar Notas' : 'Adicionar Notas'}
                </Button>
              )}
            </div>
            <Card className="border-gray-200 bg-white shadow-sm">
              <CardContent className="p-6">
                {isEditingNotes ? (
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="notes" className="text-sm font-medium">
                        Observações sobre o cliente
                      </Label>
                      <Textarea
                        id="notes"
                        placeholder="Digite suas observações sobre o cliente..."
                        value={notesValue}
                        onChange={(e) => setNotesValue(e.target.value)}
                        rows={6}
                        className="resize-none border-gray-200 focus:border-primary focus:ring-primary"
                      />
                      <p className="text-xs text-muted-foreground">
                        {notesValue.length}/1000 caracteres
                      </p>
                    </div>
                    <div className="flex items-center justify-end gap-2 pt-2 border-t border-gray-100">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={handleCancelEditNotes}
                        disabled={updateNotes.isPending}
                        className="bg-white hover:bg-gray-50 border-gray-200"
                      >
                        Cancelar
                      </Button>
                      <Button
                        size="sm"
                        onClick={handleSaveNotes}
                        disabled={updateNotes.isPending}
                        className="bg-primary hover:bg-primary/90"
                      >
                        {updateNotes.isPending ? 'Salvando...' : 'Salvar Notas'}
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {currentNotes ? (
                      <div className="prose prose-sm max-w-none">
                        <p className="text-foreground whitespace-pre-wrap leading-relaxed">
                          {currentNotes}
                        </p>
                      </div>
                    ) : (
                      <div className="text-center py-8">
                        <StickyNote className="h-12 w-12 text-muted-foreground mx-auto mb-3 opacity-50" />
                        <p className="text-sm text-muted-foreground mb-4">
                          Nenhuma nota adicionada ainda
                        </p>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={handleStartEditNotes}
                          className="bg-white hover:bg-gray-50 border-gray-200"
                        >
                          <StickyNote className="h-4 w-4 mr-2" />
                          Adicionar Notas
                        </Button>
                      </div>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        )}
      </div>

      {/* Modais de Ações de Calls */}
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

      <CallNotesModal
        call={selectedCall}
        open={callNotesModalOpen}
        onOpenChange={setCallNotesModalOpen}
      />

      <CallDetailModal
        call={selectedCall}
        open={callDetailModalOpen}
        onOpenChange={setCallDetailModalOpen}
      />

      <CompleteCallModal
        call={selectedCall}
        open={completeCallModalOpen}
        onOpenChange={setCompleteCallModalOpen}
      />

    </AppShell>
  )
}
