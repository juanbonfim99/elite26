import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { Card, CardHeader, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Avatar } from '@/components/shared/avatar'
import { Phone, Calendar, Star, ChevronRight, PhoneOff, CalendarX, StickyNote } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { Subscription, Call } from '@/types'

interface ClientCardProps {
  subscription: Subscription
  subscriptions?: Subscription[]
  lastCall?: Call
  nextCall?: Call
  averageRating?: {
    average: string
    count: number
  }
  totalRemainingCalls?: number
  onClick: () => void
  onNotesClick?: () => void
}

export function ClientCard({
  subscription,
  subscriptions,
  lastCall,
  nextCall,
  averageRating,
  totalRemainingCalls,
  onClick,
  onNotesClick,
}: ClientCardProps) {
  const client = subscription.client
  const product = subscription.product
  const allSubscriptions = subscriptions || [subscription]

  if (!client || !product) {
    return null
  }

  // Calcular total de calls (soma de todas as subscriptions)
  const totalCalls = allSubscriptions.reduce((sum, s) => sum + s.total_calls, 0)
  const remainingCalls = totalRemainingCalls ?? allSubscriptions.reduce((sum, s) => sum + s.remaining_calls, 0)
  
  // Calcular porcentagem de calls restantes
  const remainingPercentage = totalCalls > 0 ? (remainingCalls / totalCalls) * 100 : 0

  // Código de cores para badge de calls restantes
  const callsBadgeColor =
    remainingPercentage > 50
      ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
      : remainingPercentage >= 20
      ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
      : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'

  return (
    <Card
      className="hover:shadow-md transition-shadow cursor-pointer"
      onClick={onClick}
    >
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          {/* Avatar + Nome + Produto */}
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <Avatar
              src={client.avatar_url}
              name={client.name}
              size="lg"
            />
            <div className="flex-1 min-w-0">
              <h3 className="text-lg font-medium truncate">{client.name}</h3>
              <p className="text-sm text-muted-foreground">
                {allSubscriptions.length > 1 
                  ? `${allSubscriptions.length} assinaturas` 
                  : product.name}
              </p>
            </div>
          </div>

          {/* Botões de ação */}
          <div className="flex items-center gap-1 flex-shrink-0 ml-2">
            {onNotesClick && (
              <button
                onClick={(e) => {
                  e.stopPropagation()
                  onNotesClick()
                }}
                className="p-1 rounded-md hover:bg-muted transition-colors"
                title="Notas sobre o cliente"
              >
                <StickyNote className={cn(
                  "h-4 w-4",
                  subscription.specialist_notes
                    ? "text-primary"
                    : "text-muted-foreground"
                )} />
              </button>
            )}
            <ChevronRight className="h-5 w-5 text-muted-foreground" />
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-3">
        {/* Badge de calls restantes */}
        <div>
          <Badge className={cn('font-medium', callsBadgeColor)}>
            <Phone className="h-3 w-3 mr-1" />
            {remainingCalls} de {totalCalls} calls restantes
          </Badge>
        </div>

        {/* Última call */}
        <div className="flex items-center gap-2 text-sm">
          {lastCall ? (
            <>
              <Calendar className="h-4 w-4 text-muted-foreground flex-shrink-0" />
              <div className="flex-1 min-w-0">
                <span className="text-muted-foreground">Última: </span>
                <time className="font-medium">
                  {format(new Date(lastCall.scheduled_at), "d 'de' MMM yyyy", { locale: ptBR })}
                </time>
              </div>
            </>
          ) : (
            <>
              <CalendarX className="h-4 w-4 text-muted-foreground flex-shrink-0" />
              <span className="text-muted-foreground">Nenhuma call realizada</span>
            </>
          )}
        </div>

        {/* Próxima call */}
        <div className="flex items-center gap-2 text-sm">
          {nextCall ? (
            <>
              <Calendar className="h-4 w-4 text-primary flex-shrink-0" />
              <div className="flex-1 min-w-0">
                <span className="text-muted-foreground">Próxima: </span>
                <time className="font-medium text-primary">
                  {format(new Date(nextCall.scheduled_at), "d 'de' MMM yyyy", { locale: ptBR })}
                </time>
              </div>
            </>
          ) : (
            <>
              <PhoneOff className="h-4 w-4 text-muted-foreground flex-shrink-0" />
              <span className="text-muted-foreground">Sem calls agendadas</span>
            </>
          )}
        </div>

        {/* Avaliação média */}
        {averageRating && (
          <div className="flex items-center gap-2 pt-2 border-t">
            <div className="flex items-center">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star
                  key={star}
                  className={cn(
                    'h-4 w-4',
                    star <= parseFloat(averageRating.average)
                      ? 'fill-yellow-400 text-yellow-400'
                      : 'text-gray-300 dark:text-gray-600'
                  )}
                />
              ))}
            </div>
            <span className="text-sm font-medium">{averageRating.average}</span>
            <span className="text-xs text-muted-foreground">
              ({averageRating.count} {averageRating.count === 1 ? 'avaliação' : 'avaliações'})
            </span>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
