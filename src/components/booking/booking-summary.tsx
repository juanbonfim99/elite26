import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Avatar } from '@/components/shared/avatar'
import { ChevronLeft, Calendar as CalendarIcon, Clock, User, Loader2 } from 'lucide-react'
import { format, parseISO } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import type { Subscription } from '@/types'

interface BookingSummaryProps {
  subscription: Subscription
  selectedDate: string // YYYY-MM-DD
  selectedSlot: string // HH:mm
  participantName: string
  participantEmail: string
  isClientParticipating: boolean
  onBack: () => void
  onConfirm: (data: { topic?: string; client_notes?: string }) => void
  isSubmitting?: boolean
}

export function BookingSummary({
  subscription,
  selectedDate,
  selectedSlot,
  participantName,
  participantEmail,
  isClientParticipating,
  onBack,
  onConfirm,
  isSubmitting = false,
}: BookingSummaryProps) {
  const [topic, setTopic] = useState('')
  const [notes, setNotes] = useState('')

  const formatDateTimeLabel = () => {
    const date = parseISO(selectedDate)
    return format(date, "EEEE, dd 'de' MMMM", { locale: ptBR })
  }

  // Calcular horário de fim (60 minutos depois - 1 hora)
  const calculateEndTime = () => {
    const [hour, minute] = selectedSlot.split(':').map(Number)
    const totalMinutes = hour * 60 + minute + 60
    const endHour = Math.floor(totalMinutes / 60)
    const endMinute = totalMinutes % 60
    return `${String(endHour).padStart(2, '0')}:${String(endMinute).padStart(2, '0')}`
  }

  const handleConfirm = () => {
    onConfirm({
      topic: topic.trim() || undefined,
      client_notes: notes.trim() || undefined,
    })
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Confirme os detalhes</CardTitle>
        <CardDescription>
          Revise as informações antes de confirmar o agendamento
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Resumo da Call */}
        <div className="rounded-lg border-2 border-primary/20 bg-primary/5 p-4 space-y-3">
          <h3 className="font-semibold text-sm text-muted-foreground uppercase">
            Resumo da Call
          </h3>

          <div className="space-y-2">
            {/* Data */}
            <div className="flex items-start gap-3">
              <CalendarIcon className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-medium capitalize">{formatDateTimeLabel()}</p>
              </div>
            </div>

            {/* Horário */}
            <div className="flex items-start gap-3">
              <Clock className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-medium">
                  {selectedSlot} - {calculateEndTime()} (1h)
                </p>
                <p className="text-xs text-muted-foreground">
                  Horário de Brasília (UTC-3)
                </p>
              </div>
            </div>

            {/* Participante */}
            <div className="flex items-start gap-3">
              <User className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-medium">{participantName}</p>
                <p className="text-sm text-muted-foreground">{participantEmail}</p>
                {isClientParticipating && (
                  <p className="text-xs text-blue-600 dark:text-blue-400 mt-1">
                    Você vai participar
                  </p>
                )}
              </div>
            </div>

            {/* Especialista */}
            <div className="flex items-start gap-3 pt-2 border-t">
              <Avatar
                src={subscription.specialist?.avatar_url || undefined}
                name={subscription.specialist?.name || 'Especialista'}
                size="sm"
                className="mt-1"
              />
              <div>
                <p className="text-sm text-muted-foreground">Especialista</p>
                <p className="font-medium">{subscription.specialist?.name || 'Especialista'}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Assunto (opcional) */}
        <div className="space-y-2">
          <Label htmlFor="topic">Assunto da call (opcional)</Label>
          <Textarea
            id="topic"
            placeholder="Ex: Revisão de contrato, estratégia de vendas, etc."
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            maxLength={200}
            rows={3}
          />
          <p className="text-xs text-muted-foreground text-right">
            {topic.length}/200 caracteres
          </p>
        </div>

        {/* Observações (opcional) */}
        <div className="space-y-2">
          <Label htmlFor="notes">Observações (opcional)</Label>
          <Textarea
            id="notes"
            placeholder="Informações adicionais ou contexto importante"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            maxLength={500}
            rows={4}
          />
          <p className="text-xs text-muted-foreground text-right">
            {notes.length}/500 caracteres
          </p>
        </div>

        {/* Botões */}
        <div className="flex items-center justify-between pt-4">
          <Button variant="outline" onClick={onBack} disabled={isSubmitting}>
            <ChevronLeft className="mr-2 h-4 w-4" />
            Voltar
          </Button>

          <Button onClick={handleConfirm} disabled={isSubmitting} size="lg">
            {isSubmitting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Agendando...
              </>
            ) : (
              'Confirmar Agendamento'
            )}
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
