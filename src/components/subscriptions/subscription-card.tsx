import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Avatar } from '@/components/shared/avatar'
import { Calendar, MessageCircle } from 'lucide-react'
import type { Subscription } from '@/types'
import { useNavigate } from 'react-router-dom'

interface SubscriptionCardProps {
  subscription: Subscription
}

export function SubscriptionCard({ subscription }: SubscriptionCardProps) {
  const navigate = useNavigate()

  const handleWhatsApp = () => {
    if (subscription.specialist?.whatsapp_number) {
      const number = subscription.specialist.whatsapp_number.replace(/\D/g, '')
      window.open(`https://wa.me/${number}`, '_blank')
    }
  }

  const handleScheduleCall = () => {
    navigate('/client/schedule', { state: { subscriptionId: subscription.id } })
  }

  const remainingPercentage = (subscription.remaining_calls / subscription.total_calls) * 100
  const badgeVariant = remainingPercentage > 50 ? 'default' : remainingPercentage > 20 ? 'secondary' : 'destructive'

  const specialistName = subscription.specialist?.name || 'Especialista'
  const specialistAvatar = subscription.specialist?.avatar_url

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-lg font-medium">
          {subscription.product?.name || 'Produto'}
        </CardTitle>
        <Badge variant={badgeVariant}>
          {subscription.remaining_calls} de {subscription.total_calls} calls
        </Badge>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Descrição do produto */}
        {subscription.product?.description && (
          <p className="text-sm text-muted-foreground">
            {subscription.product.description}
          </p>
        )}

        {/* Especialista com Avatar */}
        <div className="flex items-center gap-3">
          <Avatar
            src={specialistAvatar}
            name={specialistName}
            size="md"
          />
          <div className="flex flex-col">
            <span className="text-sm font-medium">{specialistName}</span>
            <span className="text-xs text-muted-foreground">Seu especialista</span>
          </div>
        </div>

        {/* Barra de progresso */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Calls utilizadas</span>
            <span>
              {subscription.total_calls - subscription.remaining_calls}/{subscription.total_calls}
            </span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
            <div
              className="h-full bg-primary transition-all"
              style={{ width: `${100 - remainingPercentage}%` }}
            />
          </div>
        </div>

        {/* Ações */}
        <div className="flex gap-2">
          <Button
            onClick={handleScheduleCall}
            disabled={subscription.remaining_calls === 0}
            className="flex-1"
          >
            <Calendar className="mr-2 h-4 w-4" />
            Agendar Call
          </Button>
          <Button
            variant="outline"
            onClick={handleWhatsApp}
            disabled={!subscription.specialist?.whatsapp_number}
          >
            <MessageCircle className="h-4 w-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
