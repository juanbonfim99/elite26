import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Avatar } from '@/components/shared/avatar'
import { Calendar } from 'lucide-react'
import type { Subscription } from '@/types'
import { useNavigate } from 'react-router-dom'

// WhatsApp Icon Component
const WhatsAppIcon = ({ className }: { className?: string }) => (
  <svg
    className={className}
    viewBox="0 0 24 24"
    fill="currentColor"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>
  </svg>
)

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
    // Usar rota compartilhada que funciona para client e specialist
    navigate(`/schedule?subscriptionId=${subscription.id}`)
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
            <WhatsAppIcon className="h-4 w-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
