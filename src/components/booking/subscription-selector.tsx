import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { EmptyState } from '@/components/shared/empty-state'
import { Avatar } from '@/components/shared/avatar'
import { ChevronRight, Calendar as CalendarIcon } from 'lucide-react'
import type { Subscription } from '@/types'

interface SubscriptionSelectorProps {
  subscriptions: Subscription[]
  onSelect: (subscription: Subscription) => void
  loading?: boolean
  isSpecialistView?: boolean
}

export function SubscriptionSelector({ subscriptions, onSelect, loading, isSpecialistView = false }: SubscriptionSelectorProps) {
  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Escolha uma assinatura</CardTitle>
          <CardDescription>Carregando suas assinaturas...</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {[1, 2].map((i) => (
              <div key={i} className="h-24 bg-muted animate-pulse rounded-lg" />
            ))}
          </div>
        </CardContent>
      </Card>
    )
  }

  const activeSubscriptions = subscriptions.filter(
    (sub) => sub.status === 'active' && sub.remaining_calls > 0
  )

  if (activeSubscriptions.length === 0) {
    return (
      <EmptyState
        icon={CalendarIcon}
        title="Sem assinaturas disponíveis"
        description="Você não possui assinaturas ativas com calls disponíveis"
      />
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Escolha uma assinatura</CardTitle>
        <CardDescription>
          {isSpecialistView
            ? 'Selecione a assinatura do cliente para agendar a call'
            : 'Selecione a assinatura para agendar sua call'}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {activeSubscriptions.map((subscription) => (
            <button
              key={subscription.id}
              onClick={() => onSelect(subscription)}
              className="w-full text-left p-4 rounded-lg border-2 border-border hover:border-primary hover:bg-accent/50 transition-all group"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <Avatar
                    src={
                      isSpecialistView
                        ? subscription.client?.avatar_url || undefined
                        : subscription.specialist?.avatar_url || undefined
                    }
                    name={
                      isSpecialistView
                        ? subscription.client?.name || 'Cliente'
                        : subscription.specialist?.name || 'Especialista'
                    }
                    size="lg"
                  />
                  <div>
                    <h3 className="font-semibold text-base group-hover:text-primary transition-colors">
                      {subscription.product?.name || 'Produto'}
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      {isSpecialistView
                        ? `Cliente: ${subscription.client?.name || 'Cliente'}`
                        : `Especialista: ${subscription.specialist?.name || 'Especialista'}`}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      {subscription.remaining_calls} de {subscription.total_calls} calls disponíveis
                    </p>
                  </div>
                </div>
                <ChevronRight className="h-5 w-5 text-muted-foreground group-hover:text-primary transition-colors" />
              </div>
            </button>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
