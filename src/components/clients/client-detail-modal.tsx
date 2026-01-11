import { useMemo } from 'react'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { Avatar } from '@/components/shared/avatar'
import { StatCard } from '@/components/shared/stat-card'
import { CallCard } from '@/components/calls/call-card'
import { EmptyState } from '@/components/shared/empty-state'
import {
  Phone,
  Mail,
  Package,
  Calendar,
  Star,
  TrendingUp,
  PhoneCall,
  MessageCircle,
} from 'lucide-react'
import { SubscriptionCard } from '@/components/subscriptions/subscription-card'
import type { Subscription, Call } from '@/types'

interface ClientDetailModalProps {
  subscriptions: Subscription[]
  calls: Call[]
  open: boolean
  onOpenChange: (open: boolean) => void
  onCallAction?: (action: string, callId: string) => void
  onCallClick?: (call: Call) => void
}

export function ClientDetailModal({
  subscriptions,
  calls,
  open,
  onOpenChange,
  onCallAction,
  onCallClick,
}: ClientDetailModalProps) {
  const client = subscriptions[0]?.client

  // Calcular métricas agregadas de todas as subscriptions
  const metrics = useMemo(() => {
    if (!subscriptions.length || !calls.length) {
      return {
        completedCalls: 0,
        remainingCalls: subscriptions.reduce((sum, s) => sum + s.remaining_calls, 0),
        averageRating: null,
        attendanceRate: null,
      }
    }

    // Calls completadas (contar apenas calls com status 'completed')
    const completedCallsCount = calls.filter((c) => c.status === 'completed').length

    // Avaliação média (de todas as calls de todas as subscriptions)
    const evaluatedCalls = calls.filter(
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

    // Taxa de comparecimento (de todas as calls)
    const scheduledCalls = calls.filter((c) =>
      ['completed', 'no_show'].includes(c.status)
    )
    const noShows = calls.filter((c) => c.status === 'no_show')
    const attendanceRate =
      scheduledCalls.length > 0
        ? Math.round(
            ((scheduledCalls.length - noShows.length) / scheduledCalls.length) *
              100
          )
        : null

    return {
      completedCalls: completedCallsCount,
      remainingCalls: subscriptions.reduce((sum, s) => sum + s.remaining_calls, 0),
      averageRating,
      attendanceRate,
    }
  }, [subscriptions, calls])

  // Filtrar e ordenar calls completas por data (mais recente primeiro)
  const completedCalls = useMemo(() => {
    return calls
      .filter((c) => c.status === 'completed')
      .sort(
        (a, b) =>
          new Date(b.scheduled_at).getTime() - new Date(a.scheduled_at).getTime()
      )
  }, [calls])

  // Filtrar e ordenar próximas calls (agendadas) por data (mais próxima primeiro)
  const upcomingCalls = useMemo(() => {
    const now = new Date()
    return calls
      .filter(
        (c) =>
          (c.status === 'scheduled' || c.status === 'confirmed') &&
          new Date(c.scheduled_at) > now
      )
      .sort(
        (a, b) =>
          new Date(a.scheduled_at).getTime() - new Date(b.scheduled_at).getTime()
      )
  }, [calls])

  if (!subscriptions.length || !client) {
    return null
  }

  const totalCalls = subscriptions.reduce((sum, s) => sum + s.total_calls, 0)
  const totalRemainingCalls = subscriptions.reduce((sum, s) => sum + s.remaining_calls, 0)
  const progressPercentage = totalCalls > 0 ? (totalRemainingCalls / totalCalls) * 100 : 0

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="sr-only">Detalhes do Cliente</DialogTitle>
        </DialogHeader>

        {/* Header com Avatar e Info Básica */}
        <div className="flex items-start gap-4 pb-4 border-b">
          <Avatar src={client.avatar_url} name={client.name} size="xl" />
          <div className="flex-1 min-w-0">
            <h2 className="text-2xl font-bold mb-1">{client.name}</h2>
            <div className="space-y-1">
              {client.email && (
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Mail className="h-4 w-4 flex-shrink-0" />
                  <span className="truncate">{client.email}</span>
                </div>
              )}
              {client.phone && (
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Phone className="h-4 w-4 flex-shrink-0" />
                  <span>{client.phone}</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Assinaturas */}
        <div className="space-y-3">
          <h3 className="text-lg font-semibold">
            {subscriptions.length > 1 ? 'Assinaturas' : 'Assinatura'}
          </h3>
          {subscriptions.length > 1 ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {subscriptions.map((subscription) => (
                <SubscriptionCard key={subscription.id} subscription={subscription} />
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className="pt-6 space-y-4">
                {/* Produto */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Package className="h-5 w-5 text-primary" />
                    <span className="font-medium">{subscriptions[0].product?.name}</span>
                  </div>
                  <Badge
                    variant={subscriptions[0].status === 'active' ? 'default' : 'secondary'}
                  >
                    {subscriptions[0].status === 'active' ? 'Ativa' : subscriptions[0].status}
                  </Badge>
                </div>

                {/* Data de início */}
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Calendar className="h-4 w-4 flex-shrink-0" />
                  <span>
                    Início:{' '}
                    {format(new Date(subscriptions[0].start_date), "d 'de' MMMM 'de' yyyy", {
                      locale: ptBR,
                    })}
                  </span>
                </div>

                {/* Progress Bar */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Calls utilizadas</span>
                    <span className="font-medium">
                      {metrics.completedCalls} de {totalCalls}
                    </span>
                  </div>
                  <div className="h-2 bg-secondary rounded-full overflow-hidden">
                    <div
                      className="h-full bg-primary transition-all"
                      style={{ width: `${100 - progressPercentage}%` }}
                    />
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {totalRemainingCalls}{' '}
                    {totalRemainingCalls === 1 ? 'call restante' : 'calls restantes'}
                  </p>
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Estatísticas */}
        <div className="space-y-3">
          <h3 className="text-lg font-semibold">Estatísticas</h3>
          <div className="grid grid-cols-2 gap-4">
            <StatCard
              title="Calls Completas"
              value={metrics.completedCalls}
              icon={PhoneCall}
            />
            <StatCard
              title="Calls Restantes"
              value={metrics.remainingCalls}
              icon={Phone}
            />
            {metrics.averageRating !== null && (
              <StatCard
                title="Avaliação Média"
                value={metrics.averageRating}
                icon={Star}
              />
            )}
            {metrics.attendanceRate !== null && (
              <StatCard
                title="Taxa de Comparecimento"
                value={`${metrics.attendanceRate}%`}
                icon={TrendingUp}
              />
            )}
          </div>
        </div>

        {/* Próximas Calls */}
        <div className="space-y-3">
          <h3 className="text-lg font-semibold">Próximas Calls</h3>
          {upcomingCalls.length > 0 ? (
            <div className="space-y-3 max-h-96 overflow-y-auto pr-2">
              {upcomingCalls.map((call) => (
                <CallCard
                  key={call.id}
                  call={call}
                  variant="specialist"
                  onAction={onCallAction}
                  onClick={onCallClick ? () => onCallClick(call) : undefined}
                />
              ))}
            </div>
          ) : (
            <EmptyState
              icon={Calendar}
              title="Nenhuma call agendada"
              description="Este cliente não tem calls agendadas no momento"
            />
          )}
        </div>

        {/* Calls Completas */}
        <div className="space-y-3">
          <h3 className="text-lg font-semibold">Calls Completas</h3>
          {completedCalls.length > 0 ? (
            <div className="space-y-3 max-h-96 overflow-y-auto pr-2">
              {completedCalls.map((call) => (
                <CallCard
                  key={call.id}
                  call={call}
                  variant="specialist"
                  onAction={onCallAction}
                  onClick={onCallClick ? () => onCallClick(call) : undefined}
                />
              ))}
            </div>
          ) : (
            <EmptyState
              icon={Calendar}
              title="Nenhuma call completa ainda"
              description="Este cliente ainda não tem calls completas"
            />
          )}
        </div>

        {/* Footer com Ações */}
        <div className="flex flex-col sm:flex-row gap-2 pt-4 border-t">
          {client.phone && (
            <Button
              variant="outline"
              className="flex-1"
              onClick={() => {
                const phone = client.phone!.replace(/\D/g, '')
                window.open(`https://wa.me/55${phone}`, '_blank')
              }}
            >
              <MessageCircle className="h-4 w-4 mr-2" />
              WhatsApp
            </Button>
          )}
          <Button
            variant="secondary"
            className="flex-1"
            onClick={() => onOpenChange(false)}
          >
            Fechar
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
