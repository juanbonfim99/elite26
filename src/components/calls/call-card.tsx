import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { Card, CardHeader, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { CallStatusBadge } from './call-status-badge'
import { User, Briefcase, Building2, Clock, Calendar as CalendarIcon, Star, MoreVertical, Video, Package, StickyNote, CheckCircle } from 'lucide-react'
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
  onClick?: () => void
  callNumber?: number // Número da call na assinatura
}

export function CallCard({ call, variant, onAction, onClick, callNumber }: CallCardProps) {
  const canCancel = call.status === 'scheduled' || call.status === 'confirmed'
  const canEvaluate = call.status === 'completed' && !call.evaluation && variant === 'client'
  const canComplete = (call.status === 'scheduled' || call.status === 'confirmed') &&
                     new Date(call.scheduled_at) <= new Date() &&
                     variant === 'specialist'
  const isUpcoming = new Date(call.scheduled_at) > new Date()
  const hasMeetLink = call.meet_link && (call.status === 'scheduled' || call.status === 'confirmed')
  const productName = call.subscription?.product?.name || 'Produto'

  const handleAction = (action: string) => {
    console.log('🎯 CallCard - handleAction:', { action, callId: call.id, hasOnAction: !!onAction })
    if (onAction) {
      onAction(action, call.id)
    } else {
      console.warn('⚠️ CallCard - onAction prop não definida!')
    }
  }

  return (
    <Card
      className={cn(
        "hover:shadow-md transition-shadow",
        onClick && "cursor-pointer hover:bg-muted/50"
      )}
      onClick={onClick}
    >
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
              <DropdownMenuItem onClick={() => handleAction('notes')}>
                <StickyNote className="h-4 w-4 mr-2" />
                {call.specialist_notes ? 'Editar Notas' : 'Adicionar Notas'}
              </DropdownMenuItem>
              {canComplete && (
                <DropdownMenuItem onClick={() => handleAction('complete')}>
                  <CheckCircle className="h-4 w-4 mr-2" />
                  Marcar como Concluída
                </DropdownMenuItem>
              )}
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
        {/* Produto e número da call */}
        <div className="flex items-center justify-between gap-2 pb-2 border-b">
          <div className="flex items-center gap-2">
            <Package className="h-4 w-4 text-primary" />
            <span className="text-sm font-medium text-primary">{productName}</span>
          </div>
          {callNumber && (
            <span className="text-xs font-semibold bg-primary/10 text-primary px-2 py-1 rounded">
              Call #{callNumber}
            </span>
          )}
        </div>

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

        {/* Link do Google Meet */}
        {hasMeetLink && (
          <div className="pt-3 border-t">
            <a
              href={call.meet_link!}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 p-3 rounded-lg bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800 hover:bg-blue-100 dark:hover:bg-blue-950/30 transition-colors group"
            >
              <img 
                src="https://upload.wikimedia.org/wikipedia/commons/9/9b/Google_Meet_icon_%282020%29.svg" 
                alt="Google Meet" 
                className="h-5 w-5"
              />
              <div className="flex-1">
                <p className="text-sm font-medium text-blue-700 dark:text-blue-300">
                  Entrar na videochamada
                </p>
                <p className="text-xs text-blue-600 dark:text-blue-400">
                  Google Meet
                </p>
              </div>
              <Video className="h-4 w-4 text-blue-600 dark:text-blue-400 group-hover:scale-110 transition-transform" />
            </a>
          </div>
        )}

        {/* Assunto */}
        {call.topic && (
          <p className="text-sm text-muted-foreground line-clamp-2 pt-2 border-t">
            {call.topic}
          </p>
        )}

        {/* Avaliação */}
        {call.evaluation && typeof call.evaluation === 'object' && 'rating' in call.evaluation && (
          <div className="mt-3 pt-3 border-t space-y-2 bg-amber-50/50 dark:bg-amber-950/10 -mx-6 px-6 -mb-6 pb-6 rounded-b-lg">
            <div className="flex items-center gap-2">
              <div className="flex items-center">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    className={cn(
                      'h-4 w-4',
                      star <= (call.evaluation as any).rating
                        ? 'fill-yellow-400 text-yellow-400'
                        : 'text-gray-300 dark:text-gray-600'
                    )}
                  />
                ))}
              </div>
              <span className="text-xs font-medium text-muted-foreground">
                Avaliação do cliente
              </span>
            </div>
            {(call.evaluation as any).comment && (
              <p className="text-sm text-muted-foreground line-clamp-2">
                "{(call.evaluation as any).comment}"
              </p>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
