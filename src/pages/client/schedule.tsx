import { useState, useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '@/hooks/use-auth'
import { useSubscriptions } from '@/hooks/use-subscriptions'
import { useCreateCall } from '@/hooks/use-calls'
import { AppShell } from '@/components/layout/app-shell'
import { PageHeader } from '@/components/shared/page-header'
import { SubscriptionSelector } from '@/components/booking/subscription-selector'
import { ParticipantForm } from '@/components/booking/participant-form'
import { DateSelector } from '@/components/booking/date-selector'
import { SlotPicker } from '@/components/booking/slot-picker'
import { BookingSummary } from '@/components/booking/booking-summary'
import { toast } from 'sonner'
import type { Subscription } from '@/types'

type Step = 'subscription' | 'participant' | 'date' | 'slot' | 'summary'

interface BookingState {
  subscription: Subscription | null
  is_client_participating: boolean
  participant_name: string
  participant_email: string
  selected_date: string
  selected_slot: string
}

export default function ScheduleCallPage() {
  const { user, loading: authLoading } = useAuth()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  
  // State do wizard
  const [currentStep, setCurrentStep] = useState<Step>('subscription')
  const [bookingState, setBookingState] = useState<BookingState>({
    subscription: null,
    is_client_participating: true,
    participant_name: '',
    participant_email: '',
    selected_date: '',
    selected_slot: '',
  })

  // Verificar se veio de um contexto (subscriptionId na URL)
  const subscriptionIdFromUrl = searchParams.get('subscriptionId')

  // Hooks - buscar subscriptions baseado no role
  const { data: subscriptions, isLoading: subsLoading } = useSubscriptions(
    user?.role === 'client'
      ? { clientId: user?.id, status: 'active' }
      : user?.role === 'specialist'
      ? { specialistId: user?.id, status: 'active' }
      : undefined
  )
  const createCall = useCreateCall()

  // Auto-selecionar subscription quando vem da URL
  useEffect(() => {
    if (subscriptionIdFromUrl && currentStep === 'subscription' && subscriptions && subscriptions.length > 0) {
      const sub = subscriptions.find((s) => s.id === subscriptionIdFromUrl)
      if (sub) {
        setBookingState((prev) => ({ ...prev, subscription: sub }))
        setCurrentStep('participant')
      }
    }
  }, [subscriptionIdFromUrl, subscriptions, currentStep])

  // Auth check - aceitar client ou specialist (depois de todos os hooks)
  if (authLoading) return null
  if (!user || (user.role !== 'client' && user.role !== 'specialist')) {
    navigate('/login')
    return null
  }

  // Redirecionar especialistas suspensos
  if (user.role === 'specialist' && user.status === 'suspended') {
    navigate('/specialist/suspended')
    return null
  }

  // Step 1: Escolher Subscription
  const handleSelectSubscription = (subscription: Subscription) => {
    setBookingState({ ...bookingState, subscription })
    setCurrentStep('participant')
  }

  // Step 2: Participante
  const handleParticipantNext = (data: {
    is_client_participating: boolean
    participant_name: string
    participant_email: string
  }) => {
    setBookingState({
      ...bookingState,
      is_client_participating: data.is_client_participating,
      participant_name: data.participant_name,
      participant_email: data.participant_email,
    })
    setCurrentStep('date')
  }

  const handleParticipantBack = () => {
    setCurrentStep('subscription')
  }

  // Step 3: Data
  const handleSelectDate = (date: string) => {
    setBookingState({ ...bookingState, selected_date: date })
    setCurrentStep('slot')
  }

  const handleDateBack = () => {
    setCurrentStep('participant')
  }

  // Step 4: Slot
  const handleSelectSlot = (slot: string) => {
    setBookingState({ ...bookingState, selected_slot: slot })
    setCurrentStep('summary')
  }

  const handleSlotBack = () => {
    setCurrentStep('date')
  }

  // Step 5: Summary e Confirmação
  const handleSummaryBack = () => {
    setCurrentStep('slot')
  }

  const handleConfirm = async (data: { topic?: string; client_notes?: string }) => {
    if (!bookingState.subscription) {
      toast.error('Erro: Subscription não encontrada')
      return
    }

    try {
      // Construir ISO datetime (UTC-3 -> UTC)
      const scheduledAt = `${bookingState.selected_date}T${bookingState.selected_slot}:00-03:00`

      await createCall.mutateAsync({
        subscription_id: bookingState.subscription.id,
        specialist_id: bookingState.subscription.specialist_id,
        scheduled_at: scheduledAt,
        participant_name: bookingState.participant_name,
        participant_email: bookingState.participant_email,
        is_client_participating: bookingState.is_client_participating,
        topic: data.topic,
        client_notes: data.client_notes,
      })

      toast.success('Call agendada com sucesso! 🎉', {
        description: 'Você receberá um email com os detalhes',
      })

      // Redirect para dashboard baseado no role
      setTimeout(() => {
        if (user?.role === 'specialist') {
          navigate('/specialist/clients')
        } else {
          navigate('/client')
        }
      }, 1500)
    } catch (error: any) {
      console.error('❌ Erro ao agendar call:', error)
      toast.error('Erro ao agendar call', {
        description: error?.message || 'Tente novamente em alguns instantes',
      })
    }
  }

  // Render do step atual
  const renderStep = () => {
    switch (currentStep) {
      case 'subscription':
        return (
          <SubscriptionSelector
            subscriptions={subscriptions || []}
            onSelect={handleSelectSubscription}
            loading={subsLoading}
            isSpecialistView={isSpecialist}
          />
        )

      case 'participant':
        if (!bookingState.subscription) return null
        return (
          <ParticipantForm
            clientName={
              isSpecialist
                ? bookingState.subscription.client?.name || ''
                : user.name
            }
            clientEmail={
              isSpecialist
                ? bookingState.subscription.client?.email || ''
                : user.email
            }
            productType={bookingState.subscription.product?.type || 'individual'}
            onBack={handleParticipantBack}
            onNext={handleParticipantNext}
            isSpecialistBooking={isSpecialist}
          />
        )

      case 'date':
        if (!bookingState.subscription) return null
        return (
          <DateSelector
            subscriptionId={bookingState.subscription.id}
            specialistId={bookingState.subscription.specialist_id}
            onBack={handleDateBack}
            onSelect={handleSelectDate}
          />
        )

      case 'slot':
        if (!bookingState.subscription || !bookingState.selected_date) return null
        return (
          <SlotPicker
            specialistId={bookingState.subscription.specialist_id}
            selectedDate={bookingState.selected_date}
            onBack={handleSlotBack}
            onSelect={handleSelectSlot}
          />
        )

      case 'summary':
        if (!bookingState.subscription || !bookingState.selected_date || !bookingState.selected_slot) {
          return null
        }
        return (
          <BookingSummary
            subscription={bookingState.subscription}
            selectedDate={bookingState.selected_date}
            selectedSlot={bookingState.selected_slot}
            participantName={bookingState.participant_name}
            participantEmail={bookingState.participant_email}
            isClientParticipating={bookingState.is_client_participating}
            onBack={handleSummaryBack}
            onConfirm={handleConfirm}
            isSubmitting={createCall.isPending}
          />
        )

      default:
        return null
    }
  }

  // Calcular step number para progress indicator
  const getStepNumber = (): number => {
    const steps = ['subscription', 'participant', 'date', 'slot', 'summary']
    return steps.indexOf(currentStep) + 1
  }

  const isSpecialist = user?.role === 'specialist'

  return (
    <AppShell role={isSpecialist ? 'specialist' : 'client'}>
      <PageHeader
        title="Agendar Consultoria"
        description={
          isSpecialist
            ? 'Agende uma call para o cliente selecionado'
            : 'Escolha data e horário para sua próxima call'
        }
      />

      {/* Progress Indicator */}
      <div className="mb-6">
        <div className="flex items-center justify-center gap-2">
          {[1, 2, 3, 4, 5].map((step) => (
            <div
              key={step}
              className={`h-2 rounded-full transition-all ${
                step <= getStepNumber()
                  ? 'bg-primary w-12'
                  : 'bg-muted w-8'
              }`}
            />
          ))}
        </div>
        <p className="text-center text-xs text-muted-foreground mt-2">
          Passo {getStepNumber()} de 5
        </p>
      </div>

      {/* Content */}
      <div className="max-w-2xl mx-auto">
        {renderStep()}
      </div>
    </AppShell>
  )
}
