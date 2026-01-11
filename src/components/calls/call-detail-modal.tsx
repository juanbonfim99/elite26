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
import { Avatar } from '@/components/shared/avatar'
import { CallStatusBadge } from './call-status-badge'
import { EmptyState } from '@/components/shared/empty-state'
import {
  User,
  Building2,
  Calendar as CalendarIcon,
  Star,
  Video,
  Package,
  FileText,
  X,
  // Clock, // Não usado
  // MessageSquare, // Não usado
  UserCheck,
  Briefcase
} from 'lucide-react'
import { cn } from '@/lib/utils'
import type { Call } from '@/types'

interface CallDetailModalProps {
  call: Call | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function CallDetailModal({
  call,
  open,
  onOpenChange,
}: CallDetailModalProps) {
  if (!call) return null

  const client = call.subscription?.client
  const specialist = call.specialist
  const product = call.subscription?.product

  const formatDateTime = (dateString: string) => {
    return format(new Date(dateString), "EEEE, d 'de' MMMM 'de' yyyy 'às' HH:mm", { locale: ptBR })
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <DialogTitle className="flex items-center gap-3">
              <Avatar
                src={client?.avatar_url}
                name={client?.name || call.participant_name}
                size="sm"
              />
              Detalhes da Call
            </DialogTitle>
            <CallStatusBadge status={call.status} />
          </div>
        </DialogHeader>

        <div className="space-y-6">
          {/* Informações Básicas */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Data e Horário */}
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                <CalendarIcon className="h-4 w-4" />
                Data e Horário
              </div>
              <div className="text-sm">
                {formatDateTime(call.scheduled_at)}
              </div>
              {call.completed_at && (
                <div className="text-xs text-muted-foreground">
                  Concluída em {formatDateTime(call.completed_at)}
                </div>
              )}
            </div>

            {/* Produto */}
            {product && (
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                  <Package className="h-4 w-4" />
                  Produto
                </div>
                <div className="text-sm">{product.name}</div>
                <Badge variant="outline" className="w-fit">
                  {product.type === 'individual' ? 'Individual' : 'Empresarial'}
                </Badge>
              </div>
            )}
          </div>

          {/* Participantes */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Cliente */}
            {client && (
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                  <User className="h-4 w-4" />
                  Cliente
                </div>
                <div className="flex items-center gap-3">
                  <Avatar src={client.avatar_url} name={client.name} size="sm" />
                  <div>
                    <div className="text-sm font-medium">{client.name}</div>
                    <div className="text-xs text-muted-foreground">{client.email}</div>
                    {client.phone && (
                      <div className="text-xs text-muted-foreground">{client.phone}</div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Especialista */}
            {specialist && (
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                  <Building2 className="h-4 w-4" />
                  Especialista
                </div>
                <div className="flex items-center gap-3">
                  <Avatar src={specialist.avatar_url} name={specialist.name} size="sm" />
                  <div>
                    <div className="text-sm font-medium">{specialist.name}</div>
                    <div className="text-xs text-muted-foreground">{specialist.email}</div>
                    {specialist.whatsapp_number && (
                      <div className="text-xs text-muted-foreground">
                        WhatsApp: {specialist.whatsapp_number}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Assunto */}
          {call.topic && (
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                <FileText className="h-4 w-4" />
                Assunto
              </div>
              <div className="text-sm bg-muted/50 rounded-lg p-3">
                {call.topic}
              </div>
            </div>
          )}

          {/* Link do Google Meet */}
          {call.meet_link && (
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                <Video className="h-4 w-4" />
                Videochamada
              </div>
              <a
                href={call.meet_link}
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
              </a>
            </div>
          )}

          {/* Avaliação */}
          {call.evaluation && typeof call.evaluation === 'object' && 'rating' in call.evaluation && (
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                <Star className="h-4 w-4" />
                Avaliação
              </div>
              <div className="bg-amber-50/50 dark:bg-amber-950/10 rounded-lg p-4 space-y-3">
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
                  <span className="text-sm font-medium">
                    {(call.evaluation as any).rating}/5
                  </span>
                </div>
                {(call.evaluation as any).comment && (
                  <div className="space-y-1">
                    <div className="text-xs font-medium text-muted-foreground">Comentário:</div>
                    <p className="text-sm text-muted-foreground italic">
                      "{(call.evaluation as any).comment}"
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Notas do Cliente */}
          {call.client_notes && (
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-2 text-sm font-medium text-blue-700 dark:text-blue-300">
                  <UserCheck className="h-4 w-4" />
                  Notas do Cliente
                </div>
                <Badge variant="outline" className="text-xs border-blue-200 text-blue-700 dark:border-blue-700 dark:text-blue-300">
                  Cliente
                </Badge>
              </div>
              <div className="relative text-sm bg-gradient-to-r from-blue-50 to-blue-25 dark:from-blue-950/30 dark:to-blue-950/10 rounded-lg p-4 border-l-4 border-blue-400 dark:border-blue-600 shadow-sm">
                <div className="absolute -top-2 -left-2 w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center shadow-md">
                  <UserCheck className="h-3 w-3 text-white" />
                </div>
                <div className="pl-6">
                  {call.client_notes}
                </div>
              </div>
            </div>
          )}

          {/* Notas do Especialista */}
          {call.specialist_notes && (
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-2 text-sm font-medium text-green-700 dark:text-green-300">
                  <Briefcase className="h-4 w-4" />
                  Notas do Especialista
                </div>
                <Badge variant="outline" className="text-xs border-green-200 text-green-700 dark:border-green-700 dark:text-green-300">
                  Especialista
                </Badge>
              </div>
              <div className="relative text-sm bg-gradient-to-r from-green-50 to-green-25 dark:from-green-950/30 dark:to-green-950/10 rounded-lg p-4 border-l-4 border-green-400 dark:border-green-600 shadow-sm">
                <div className="absolute -top-2 -left-2 w-6 h-6 bg-green-500 rounded-full flex items-center justify-center shadow-md">
                  <Briefcase className="h-3 w-3 text-white" />
                </div>
                <div className="pl-6">
                  {call.specialist_notes}
                </div>
              </div>
            </div>
          )}

          {/* Sem detalhes adicionais */}
          {!call.topic && !call.meet_link && !call.evaluation && !call.client_notes && !call.specialist_notes && (
            <EmptyState
              icon={FileText}
              title="Nenhum detalhe adicional"
              description="Esta call não possui notas, avaliação ou link de reunião."
            />
          )}
        </div>

        {/* Footer */}
        <div className="flex justify-end pt-4 border-t">
          <Button onClick={() => onOpenChange(false)} variant="outline">
            <X className="h-4 w-4 mr-2" />
            Fechar
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}