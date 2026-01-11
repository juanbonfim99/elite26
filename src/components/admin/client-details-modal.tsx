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
import { SubscriptionCard } from '@/components/subscriptions/subscription-card'
import { CallCard } from '@/components/calls/call-card'
import { EmptyState } from '@/components/shared/empty-state'
import { useSubscriptions } from '@/hooks/use-subscriptions'
import { useCalls } from '@/hooks/use-calls'
import { Phone, Mail, Edit, Plus, ArrowRight } from 'lucide-react'
import type { User } from '@/types'

interface ClientDetailsModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  client: User | null
  onEdit?: () => void
  onCreateSubscription?: () => void
  onTransferSpecialist?: () => void
}

export function ClientDetailsModal({
  open,
  onOpenChange,
  client,
  onEdit,
  onCreateSubscription,
  onTransferSpecialist,
}: ClientDetailsModalProps) {
  const { data: subscriptions, isLoading: loadingSubscriptions } = useSubscriptions({
    clientId: client?.id,
  })
  const { data: calls, isLoading: loadingCalls } = useCalls({
    clientId: client?.id,
  })

  const activeSubscriptions = useMemo(
    () => subscriptions?.filter((s) => s.status === 'active') || [],
    [subscriptions]
  )

  const upcomingCalls = useMemo(
    () =>
      calls
        ?.filter((c) => c.status === 'scheduled' || c.status === 'confirmed')
        .sort((a, b) => new Date(a.scheduled_at).getTime() - new Date(b.scheduled_at).getTime())
        .slice(0, 5) || [],
    [calls]
  )

  const pastCalls = useMemo(
    () =>
      calls
        ?.filter((c) => c.status === 'completed' || c.status === 'cancelled' || c.status === 'no_show')
        .sort((a, b) => new Date(b.scheduled_at).getTime() - new Date(a.scheduled_at).getTime())
        .slice(0, 5) || [],
    [calls]
  )

  if (!client) return null

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Avatar src={client.avatar_url} name={client.name} size="lg" />
              <div>
                <DialogTitle>{client.name}</DialogTitle>
                <p className="text-sm text-muted-foreground mt-1">{client.email}</p>
              </div>
            </div>
            {onEdit && (
              <Button variant="outline" size="sm" onClick={onEdit}>
                <Edit className="mr-2 h-4 w-4" />
                Editar
              </Button>
            )}
          </div>
        </DialogHeader>

        <div className="space-y-6 mt-6">
          {/* Informações de Contato */}
          <Card>
            <CardContent className="p-4">
              <h3 className="text-sm font-semibold mb-3">Informações de Contato</h3>
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm">
                  <Mail className="h-4 w-4 text-muted-foreground" />
                  <span>{client.email}</span>
                </div>
                {client.phone && (
                  <div className="flex items-center gap-2 text-sm">
                    <Phone className="h-4 w-4 text-muted-foreground" />
                    <span>{client.phone}</span>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Subscriptions Ativas */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">Assinaturas Ativas</h3>
              {onCreateSubscription && (
                <Button variant="outline" size="sm" onClick={onCreateSubscription}>
                  <Plus className="mr-2 h-4 w-4" />
                  Criar Subscription
                </Button>
              )}
            </div>
            {loadingSubscriptions ? (
              <div className="text-sm text-muted-foreground">Carregando...</div>
            ) : activeSubscriptions.length === 0 ? (
              <EmptyState
                icon={Plus}
                title="Nenhuma assinatura ativa"
                description="Crie uma assinatura para este cliente"
                action={
                  onCreateSubscription
                    ? {
                        label: 'Criar Subscription',
                        onClick: onCreateSubscription,
                      }
                    : undefined
                }
              />
            ) : (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {activeSubscriptions.map((subscription) => (
                  <SubscriptionCard key={subscription.id} subscription={subscription} />
                ))}
              </div>
            )}
          </div>

          {/* Próximas Calls */}
          {upcomingCalls.length > 0 && (
            <div>
              <h3 className="text-lg font-semibold mb-4">Próximas Calls</h3>
              <div className="space-y-3">
                {upcomingCalls.map((call) => (
                  <CallCard
                    key={call.id}
                    call={call}
                    variant="admin"
                    onClick={() => {}}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Calls Anteriores */}
          {pastCalls.length > 0 && (
            <div>
              <h3 className="text-lg font-semibold mb-4">Calls Anteriores</h3>
              <div className="space-y-3">
                {pastCalls.map((call) => (
                  <CallCard
                    key={call.id}
                    call={call}
                    variant="admin"
                    onClick={() => {}}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Ações */}
          <div className="flex gap-2 pt-4 border-t">
            {onCreateSubscription && (
              <Button variant="outline" onClick={onCreateSubscription}>
                <Plus className="mr-2 h-4 w-4" />
                Criar Subscription
              </Button>
            )}
            {onTransferSpecialist && (
              <Button variant="outline" onClick={onTransferSpecialist}>
                <ArrowRight className="mr-2 h-4 w-4" />
                Transferir Especialista
              </Button>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
