import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { Card, CardHeader, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { CallStatusBadge } from './call-status-badge'
import { User, Briefcase, Building2, Clock, Calendar as CalendarIcon, Star, MoreVertical } from 'lucide-react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import type { Call } from '@/types'
import { cn } from '@/lib/utils'

interface CallCardProps {
  call: Call
  variant: 'client' | 'specialist' | 'admin'
  onAction?: (action: string, callId: string) => void
}

export function CallCard({ call, variant, onAction }: CallCardProps) {
  const canCancel = call.status === 'scheduled' || call.status === 'confirmed'
  const canEvaluate = call.status === 'completed' && !call.evaluation && variant === 'client'
  const isUpcoming = new Date(call.scheduled_at) > new Date()

  const handleAction = (action: string) => {
    if (onAction) {
      onAction(action, call.id)
    }
  }

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        {/* Status + Horário */}
        <div className="flex items-center gap-2 flex-wrap">
          <CallStatusBadge status={call.status} />
          <div className="flex items-center gap-1 text-sm font-medium">
            <Clock className="h-3 w-3 text-muted-foreground" />
            <time>
              {format(new Date(call.scheduled_at), 'HH:mm', { locale: ptBR })}
            </time>
          </div>
        </div>

        {/* Menu de ações */}
        {(canCancel || canEvaluate) && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8">
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {canCancel && (
                <>
                  <DropdownMenuItem onClick={() => handleAction('reschedule')}>
                    Reagendar
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => handleAction('cancel')}
                    className="text-destructive"
                  >
                    Cancelar
                  </DropdownMenuItem>
                </>
              )}
              {canEvaluate && (
                <DropdownMenuItem onClick={() => handleAction('evaluate')}>
                  Avaliar Call
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </CardHeader>

      <CardContent className="space-y-3">
        {/* Data */}
        <div className="flex items-center gap-2 text-sm">
          <CalendarIcon className="h-4 w-4 text-muted-foreground" />
          <time className={cn(isUpcoming && 'font-medium text-foreground')}>
            {format(new Date(call.scheduled_at), "EEEE, d 'de' MMMM", { locale: ptBR })}
          </time>
        </div>

        {/* Participante */}
        <div className="flex items-center gap-2">
          <User className="h-4 w-4 text-muted-foreground" />
          <div>
            <p className="text-sm font-medium">{call.participant_name}</p>
            <p className="text-xs text-muted-foreground">{call.participant_email}</p>
          </div>
        </div>

        {/* Especialista (cliente e admin veem) */}
        {(variant === 'client' || variant === 'admin') && call.specialist && (
          <div className="flex items-center gap-2">
            <Briefcase className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm">{call.specialist.name}</span>
          </div>
        )}

        {/* Cliente (especialista e admin veem) */}
        {(variant === 'specialist' || variant === 'admin') && call.subscription?.client && (
          <div className="flex items-center gap-2">
            <Building2 className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm">{call.subscription.client.name}</span>
          </div>
        )}

        {/* Assunto */}
        {call.topic && (
          <p className="text-sm text-muted-foreground line-clamp-2 pt-2 border-t">
            {call.topic}
          </p>
        )}

        {/* Avaliação */}
        {call.evaluation && call.status === 'completed' && (
          <div className="flex items-center gap-1 pt-2 border-t">
            {[...Array(5)].map((_, i) => (
              <Star
                key={i}
                className={cn(
                  'h-4 w-4',
                  i < call.evaluation!.rating
                    ? 'fill-yellow-400 text-yellow-400'
                    : 'text-gray-300'
                )}
              />
            ))}
            {call.evaluation.comment && (
              <span className="text-xs text-muted-foreground ml-2">
                "{call.evaluation.comment}"
              </span>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
