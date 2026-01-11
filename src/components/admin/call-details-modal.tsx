import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
// import { Badge } from '@/components/ui/badge' // Não usado
import { Card, CardContent } from '@/components/ui/card'
import { CallStatusBadge } from '@/components/calls/call-status-badge'
import { Avatar } from '@/components/shared/avatar'
import { ArrowRight, ExternalLink, Calendar, FileText } from 'lucide-react'
// import { User, Mail } from 'lucide-react' // Não usado
import type { Call } from '@/types'

interface CallDetailsModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  call: Call | null
  onTransfer?: () => void
}

export function CallDetailsModal({ open, onOpenChange, call, onTransfer }: CallDetailsModalProps) {
  if (!call) return null

  const subscription = call.subscription as any
  const client = subscription?.client
  const specialist = call.specialist

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <DialogTitle>Detalhes da Call</DialogTitle>
            <CallStatusBadge status={call.status} />
          </div>
        </DialogHeader>

        <div className="space-y-4 mt-4">
          {/* Data e Hora */}
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <div>
                  <p className="text-sm font-medium">
                    {format(new Date(call.scheduled_at), "EEEE, d 'de' MMMM 'de' yyyy", {
                      locale: ptBR,
                    })}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {format(new Date(call.scheduled_at), "HH:mm", { locale: ptBR })} -{' '}
                    {format(
                      new Date(new Date(call.scheduled_at).getTime() + 90 * 60 * 1000),
                      'HH:mm',
                      { locale: ptBR }
                    )}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Participante */}
          <Card>
            <CardContent className="p-4">
              <h3 className="text-sm font-semibold mb-3">Participante</h3>
              <div className="flex items-center gap-3">
                <Avatar name={call.participant_name} size="md" />
                <div>
                  <p className="font-medium">{call.participant_name}</p>
                  <p className="text-sm text-muted-foreground">{call.participant_email}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Cliente */}
          {client && (
            <Card>
              <CardContent className="p-4">
                <h3 className="text-sm font-semibold mb-3">Cliente</h3>
                <div className="flex items-center gap-3">
                  <Avatar src={client.avatar_url} name={client.name} size="md" />
                  <div>
                    <p className="font-medium">{client.name}</p>
                    <p className="text-sm text-muted-foreground">{client.email}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Especialista */}
          {specialist && (
            <Card>
              <CardContent className="p-4">
                <h3 className="text-sm font-semibold mb-3">Especialista</h3>
                <div className="flex items-center gap-3">
                  <Avatar src={specialist.avatar_url} name={specialist.name} size="md" />
                  <div>
                    <p className="font-medium">{specialist.name}</p>
                    <p className="text-sm text-muted-foreground">{specialist.email}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Assunto */}
          {call.topic && (
            <Card>
              <CardContent className="p-4">
                <h3 className="text-sm font-semibold mb-2 flex items-center gap-2">
                  <FileText className="h-4 w-4" />
                  Assunto
                </h3>
                <p className="text-sm">{call.topic}</p>
              </CardContent>
            </Card>
          )}

          {/* Notas do Cliente */}
          {call.client_notes && (
            <Card>
              <CardContent className="p-4">
                <h3 className="text-sm font-semibold mb-2 flex items-center gap-2">
                  <FileText className="h-4 w-4" />
                  Notas do Cliente
                </h3>
                <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                  {call.client_notes}
                </p>
              </CardContent>
            </Card>
          )}

          {/* Notas do Especialista */}
          {call.specialist_notes && (
            <Card>
              <CardContent className="p-4">
                <h3 className="text-sm font-semibold mb-2">Notas Privadas do Especialista</h3>
                <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                  {call.specialist_notes}
                </p>
              </CardContent>
            </Card>
          )}

          {/* Avaliação */}
          {call.evaluation && (
            <Card>
              <CardContent className="p-4">
                <h3 className="text-sm font-semibold mb-2">Avaliação</h3>
                <div className="flex items-center gap-2 mb-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <span
                      key={star}
                      className={
                        star <= call.evaluation!.rating
                          ? 'text-yellow-400'
                          : 'text-gray-300'
                      }
                    >
                      ★
                    </span>
                  ))}
                  <span className="text-sm font-medium">{call.evaluation.rating}/5</span>
                </div>
                {call.evaluation.comment && (
                  <p className="text-sm text-muted-foreground">{call.evaluation.comment}</p>
                )}
              </CardContent>
            </Card>
          )}

          {/* Links */}
          {call.meet_link && (
            <Card>
              <CardContent className="p-4">
                <a
                  href={call.meet_link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 text-sm text-primary hover:underline"
                >
                  <ExternalLink className="h-4 w-4" />
                  Abrir Google Meet
                </a>
              </CardContent>
            </Card>
          )}

          {/* Ações */}
          {(call.status === 'scheduled' || call.status === 'confirmed') && onTransfer && (
            <div className="flex gap-2 pt-4 border-t">
              <Button variant="outline" onClick={onTransfer} className="flex-1">
                <ArrowRight className="mr-2 h-4 w-4" />
                Transferir Call
              </Button>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
