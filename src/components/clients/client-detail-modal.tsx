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
import type { Subscription, Call } from '@/types'

interface ClientDetailModalProps {
  subscription: Subscription | null
  calls: Call[]
  open: boolean
  onOpenChange: (open: boolean) => void
  onCallAction?: (action: string, callId: string) => void
  onCallClick?: (call: Call) => void
}

export function ClientDetailModal({
  subscription,
  calls,
  open,
  onOpenChange,
  onCallAction,
  onCallClick,
}: ClientDetailModalProps) {
  const client = subscription?.client
  const product = subscription?.product

  // Calcular métricas
  const metrics = useMemo(() => {
    if (!subscription || !calls.length) {
      return {
        completedCalls: 0,
        remainingCalls: subscription?.remaining_calls || 0,
        averageRating: null,
        attendanceRate: null,
      }
    }

    // Calls completadas
    const completedCalls = subscription.total_calls - subscription.remaining_calls

    // Avaliação média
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

    // Taxa de comparecimento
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
      completedCalls,
      remainingCalls: subscription.remaining_calls,
      averageRating,
      attendanceRate,
    }
  }, [subscription, calls])

  // Ordenar calls por data (mais recente primeiro)
  const sortedCalls = useMemo(() => {
    return [...calls].sort(
      (a, b) =>
        new Date(b.scheduled_at).getTime() - new Date(a.scheduled_at).getTime()
    )
  }, [calls])

  // Progress percentage
  const progressPercentage = subscription
    ? (subscription.remaining_calls / subscription.total_calls) * 100
    : 0

  if (!subscription || !client || !product) {
    return null
  }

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

        {/* Informações da Subscription */}
        <div className="space-y-3">
          <h3 className="text-lg font-semibold">Assinatura</h3>
          <Card>
            <CardContent className="pt-6 space-y-4">
              {/* Produto */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Package className="h-5 w-5 text-primary" />
                  <span className="font-medium">{product.name}</span>
                </div>
                <Badge
                  variant={subscription.status === 'active' ? 'default' : 'secondary'}
                >
                  {subscription.status === 'active' ? 'Ativa' : subscription.status}
                </Badge>
              </div>

              {/* Data de início */}
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Calendar className="h-4 w-4 flex-shrink-0" />
                <span>
                  Início:{' '}
                  {format(new Date(subscription.start_date), "d 'de' MMMM 'de' yyyy", {
                    locale: ptBR,
                  })}
                </span>
              </div>

              {/* Progress Bar */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Calls utilizadas</span>
                  <span className="font-medium">
                    {metrics.completedCalls} de {subscription.total_calls}
                  </span>
                </div>
                <div className="h-2 bg-secondary rounded-full overflow-hidden">
                  <div
                    className="h-full bg-primary transition-all"
                    style={{ width: `${100 - progressPercentage}%` }}
                  />
                </div>
                <p className="text-xs text-muted-foreground">
                  {subscription.remaining_calls}{' '}
                  {subscription.remaining_calls === 1 ? 'call restante' : 'calls restantes'}
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Estatísticas */}
        <div className="space-y-3">
          <h3 className="text-lg font-semibold">Estatísticas</h3>
          <div className="grid grid-cols-2 gap-4">
            <StatCard
              title="Calls Realizadas"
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

        {/* Histórico de Calls */}
        <div className="space-y-3">
          <h3 className="text-lg font-semibold">Histórico de Calls</h3>
          {sortedCalls.length > 0 ? (
            <div className="space-y-3 max-h-96 overflow-y-auto pr-2">
              {sortedCalls.map((call) => (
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
              title="Nenhuma call ainda"
              description="Este cliente ainda não tem calls agendadas ou realizadas"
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
