import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { Star, MessageSquare, Calendar } from 'lucide-react'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Avatar } from '@/components/shared/avatar'
import type { Call } from '@/types'

interface EvaluationCardProps {
  call: Call
  variant?: 'specialist' | 'client'
}

export function EvaluationCard({ call, variant = 'specialist' }: EvaluationCardProps) {
  if (!call.evaluation || !call.evaluation.evaluated_at) return null

  const { evaluation } = call
  const client = call.subscription?.client

  const getRatingEmoji = (rating: number) => {
    if (rating === 1) return '😞'
    if (rating === 2) return '😐'
    if (rating === 3) return '🙂'
    if (rating === 4) return '😊'
    if (rating === 5) return '🤩'
    return '⭐'
  }

  const getRatingText = (rating: number) => {
    if (rating === 1) return 'Ruim'
    if (rating === 2) return 'Regular'
    if (rating === 3) return 'Bom'
    if (rating === 4) return 'Muito bom'
    if (rating === 5) return 'Excelente'
    return 'Não avaliado'
  }

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Avatar
              src={client?.avatar_url}
              name={client?.name || 'Cliente'}
              size="md"
            />
            <div>
              <p className="font-medium text-sm">
                {variant === 'specialist' ? client?.name : call.participant_name}
              </p>
              <p className="text-xs text-muted-foreground">
                {call.subscription?.product?.name || 'Consultoria'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  className={`h-4 w-4 ${
                    i < evaluation.rating
                      ? 'fill-yellow-400 text-yellow-400'
                      : 'text-gray-300'
                  }`}
                />
              ))}
            </div>
            <Badge variant="secondary" className="text-xs">
              {evaluation.rating}/5
            </Badge>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-3">
        {/* Rating com emoji */}
        <div className="flex items-center gap-2">
          <span className="text-lg">{getRatingEmoji(evaluation.rating)}</span>
          <span className="text-sm font-medium">{getRatingText(evaluation.rating)}</span>
        </div>

        {/* Comentário */}
        {evaluation.comment && (
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <MessageSquare className="h-3 w-3" />
              <span>Comentário</span>
            </div>
            <p className="text-sm text-gray-700 dark:text-gray-300 bg-gray-50 dark:bg-gray-800/50 p-3 rounded-md">
              "{evaluation.comment}"
            </p>
          </div>
        )}

        {/* Informações da call */}
        <div className="flex items-center justify-between text-xs text-muted-foreground pt-2 border-t">
          <div className="flex items-center gap-1">
            <Calendar className="h-3 w-3" />
            <span>
              {(() => {
                try {
                  return format(new Date(call.scheduled_at), "dd/MM/yyyy 'às' HH:mm", { locale: ptBR })
                } catch (error) {
                  console.error('Erro ao formatar data da call:', error, call.scheduled_at)
                  return 'Data inválida'
                }
              })()}
            </span>
          </div>
          <div>
            Avaliado em {(() => {
              try {
                return evaluation.evaluated_at
                  ? format(new Date(evaluation.evaluated_at), "dd/MM/yyyy", { locale: ptBR })
                  : 'Data não disponível'
              } catch (error) {
                console.error('Erro ao formatar data da avaliação:', error, evaluation.evaluated_at)
                return 'Data inválida'
              }
            })()}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}