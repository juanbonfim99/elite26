import { useState } from 'react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { DateSelector } from '@/components/booking/date-selector'
import { SlotPicker } from '@/components/booking/slot-picker'
import { ChevronLeft, Loader2, Calendar as CalendarIcon } from 'lucide-react'
import { useRescheduleCall } from '@/hooks/use-calls'
import { toast } from 'sonner'
import { format, parseISO } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import type { Call } from '@/types'

interface RescheduleCallModalProps {
  call: Call | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

type Step = 'date' | 'slot' | 'confirm'

export function RescheduleCallModal({ call, open, onOpenChange }: RescheduleCallModalProps) {
  const [step, setStep] = useState<Step>('date')
  const [selectedDate, setSelectedDate] = useState('')
  const [selectedSlot, setSelectedSlot] = useState('')
  const rescheduleCall = useRescheduleCall()

  const handleSelectDate = (date: string) => {
    setSelectedDate(date)
    setStep('slot')
  }

  const handleSelectSlot = (slot: string) => {
    setSelectedSlot(slot)
    setStep('confirm')
  }

  const handleConfirm = async () => {
    if (!call || !selectedDate || !selectedSlot) return

    try {
      const newScheduledAt = `${selectedDate}T${selectedSlot}:00-03:00`
      
      const subscription = call.subscription as any
      const specialist = subscription?.specialist || call.specialist

      await rescheduleCall.mutateAsync({
        callId: call.id,
        specialistId: call.specialist_id,
        specialistName: specialist?.name || 'Especialista',
        oldGoogleEventId: call.google_event_id,
        newScheduledAt,
        participantName: call.participant_name,
        participantEmail: call.participant_email,
        topic: call.topic || undefined,
      })

      toast.success('Call reagendada com sucesso! 🎉', {
        description: 'O calendário foi atualizado com a nova data',
      })

      onOpenChange(false)
      resetState()
    } catch (error: any) {
      console.error('❌ Erro ao reagendar call:', error)
      toast.error('Erro ao reagendar call', {
        description: error?.message || 'Tente novamente em alguns instantes',
      })
    }
  }

  const resetState = () => {
    setStep('date')
    setSelectedDate('')
    setSelectedSlot('')
  }

  const handleBack = () => {
    if (step === 'slot') {
      setStep('date')
      setSelectedSlot('')
    } else if (step === 'confirm') {
      setStep('slot')
    }
  }

  const formatDateLabel = () => {
    if (!selectedDate) return ''
    const date = parseISO(selectedDate)
    return format(date, "EEEE, dd 'de' MMMM", { locale: ptBR })
  }

  const calculateEndTime = () => {
    if (!selectedSlot) return ''
    const [hour, minute] = selectedSlot.split(':').map(Number)
    const totalMinutes = hour * 60 + minute + 90
    const endHour = Math.floor(totalMinutes / 60)
    const endMinute = totalMinutes % 60
    return `${String(endHour).padStart(2, '0')}:${String(endMinute).padStart(2, '0')}`
  }

  if (!call) return null

  const subscription = call.subscription as any

  return (
    <Dialog 
      open={open} 
      onOpenChange={(newOpen) => {
        onOpenChange(newOpen)
        if (!newOpen) resetState()
      }}
    >
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <CalendarIcon className="h-5 w-5" />
            Reagendar Call
          </DialogTitle>
          <DialogDescription>
            Escolha uma nova data e horário para sua consultoria
          </DialogDescription>
        </DialogHeader>

        <div className="py-4">
          {/* Progress Indicator */}
          <div className="mb-6">
            <div className="flex items-center justify-center gap-2">
              {['date', 'slot', 'confirm'].map((s, idx) => (
                <div
                  key={s}
                  className={`h-2 rounded-full transition-all ${
                    ['date', 'slot', 'confirm'].indexOf(step) >= idx
                      ? 'bg-primary w-12'
                      : 'bg-muted w-8'
                  }`}
                />
              ))}
            </div>
            <p className="text-center text-xs text-muted-foreground mt-2">
              Passo {['date', 'slot', 'confirm'].indexOf(step) + 1} de 3
            </p>
          </div>

          {/* Step 1: Escolher Data */}
          {step === 'date' && (
            <DateSelector
              subscriptionId={subscription?.id || call.subscription_id}
              specialistId={call.specialist_id}
              onBack={() => onOpenChange(false)}
              onSelect={handleSelectDate}
            />
          )}

          {/* Step 2: Escolher Horário */}
          {step === 'slot' && (
            <SlotPicker
              specialistId={call.specialist_id}
              selectedDate={selectedDate}
              onBack={handleBack}
              onSelect={handleSelectSlot}
            />
          )}

          {/* Step 3: Confirmar */}
          {step === 'confirm' && (
            <div className="space-y-6">
              {/* Info da call antiga */}
              <div>
                <h3 className="text-sm font-semibold text-muted-foreground mb-2 uppercase">
                  Agendamento Atual
                </h3>
                <div className="rounded-lg border bg-muted/30 p-4">
                  <p className="text-sm font-medium capitalize">
                    {new Date(call.scheduled_at).toLocaleDateString('pt-BR', {
                      weekday: 'long',
                      day: '2-digit',
                      month: 'long',
                    })}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {new Date(call.scheduled_at).toLocaleTimeString('pt-BR', {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </p>
                </div>
              </div>

              {/* Info da call nova */}
              <div>
                <h3 className="text-sm font-semibold text-primary mb-2 uppercase">
                  Novo Agendamento
                </h3>
                <div className="rounded-lg border-2 border-primary/20 bg-primary/5 p-4 space-y-2">
                  <p className="text-sm font-semibold capitalize">
                    {formatDateLabel()}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {selectedSlot} - {calculateEndTime()} (1h30)
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Horário de Brasília (UTC-3)
                  </p>
                </div>
              </div>

              {/* Warning */}
              <div className="rounded-lg border-2 border-blue-200 bg-blue-50 dark:border-blue-900 dark:bg-blue-950/30 p-3">
                <p className="text-sm text-blue-900 dark:text-blue-100">
                  ℹ️ O evento antigo será removido do Google Calendar e um novo será criado.
                </p>
              </div>

              {/* Botões */}
              <div className="flex items-center justify-between pt-4">
                <Button variant="outline" onClick={handleBack} disabled={rescheduleCall.isPending}>
                  <ChevronLeft className="mr-2 h-4 w-4" />
                  Voltar
                </Button>

                <Button onClick={handleConfirm} disabled={rescheduleCall.isPending} size="lg">
                  {rescheduleCall.isPending ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Reagendando...
                    </>
                  ) : (
                    'Confirmar Reagendamento'
                  )}
                </Button>
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
