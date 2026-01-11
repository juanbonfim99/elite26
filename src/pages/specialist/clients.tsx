import { useState, useMemo, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '@/hooks/use-auth'
import { useSubscriptions } from '@/hooks/use-subscriptions'
import { useCalls } from '@/hooks/use-calls'
import { AppShell } from '@/components/layout/app-shell'
import { PageHeader } from '@/components/shared/page-header'
import { EmptyState } from '@/components/shared/empty-state'
import { ClientCard } from '@/components/clients/client-card'
import { ClientDetailModal } from '@/components/clients/client-detail-modal'
import { ClientNotesModal } from '@/components/clients/client-notes-modal'
import { CallNotesModal } from '@/components/calls/call-notes-modal'
import { CallDetailModal } from '@/components/calls/call-detail-modal'
import { CompleteCallModal } from '@/components/calls/complete-call-modal'
import { CancelCallModal } from '@/components/calls/cancel-call-modal'
import { RescheduleCallModal } from '@/components/calls/reschedule-call-modal'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { AdvancedSearch, type SearchFilters } from '@/components/shared/advanced-search'
import { Users, Search, ArrowUpDown, Settings, Filter } from 'lucide-react'
import type { Subscription, Call } from '@/types'

interface ClientData {
  subscription: Subscription
  lastCall?: Call
  nextCall?: Call
  averageRating?: {
    average: string
    count: number
  }
  completedCalls: number
}

type SortOption = 'name' | 'calls_remaining' | 'rating' | 'last_call'

export default function SpecialistClientsPage() {
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedSubscription, setSelectedSubscription] = useState<Subscription | null>(null)
  const [detailModalOpen, setDetailModalOpen] = useState(false)
  const [sortBy, setSortBy] = useState<SortOption>('name')
  const [currentPage, setCurrentPage] = useState(1)
  const [advancedFilters, setAdvancedFilters] = useState<SearchFilters>({})
  const [advancedSearchOpen, setAdvancedSearchOpen] = useState(false)
  const itemsPerPage = 12

  // Estados para modais de call actions
  const [selectedCall, setSelectedCall] = useState<Call | null>(null)
  const [cancelModalOpen, setCancelModalOpen] = useState(false)
  const [rescheduleModalOpen, setRescheduleModalOpen] = useState(false)

  // Estados para modal de notas do cliente
  const [notesModalOpen, setNotesModalOpen] = useState(false)
  const [callNotesModalOpen, setCallNotesModalOpen] = useState(false)
  const [callDetailModalOpen, setCallDetailModalOpen] = useState(false)

  // Verificar se há filtros ativos
  const hasActiveFilters = useMemo(() => {
    return Object.keys(advancedFilters).some(key => {
      const value = advancedFilters[key as keyof SearchFilters]
      if (Array.isArray(value)) return value.length > 0
      if (key === 'dateRange' && value) {
        const range = value as any
        return range?.start || range?.end
      }
      return value !== undefined && value !== ''
    }) || searchQuery.trim() !== ''
  }, [advancedFilters, searchQuery])
  const [completeCallModalOpen, setCompleteCallModalOpen] = useState(false)

  const { user, loading } = useAuth()
  const navigate = useNavigate()

  // Buscar subscriptions ativas do especialista
  const { data: subscriptions, isLoading: loadingSubscriptions } = useSubscriptions({
    specialistId: user?.id,
    status: 'active',
  })

  // Buscar todas as calls do especialista
  const { data: allCalls, isLoading: loadingCalls } = useCalls({
    specialistId: user?.id,
  })

  // Processar dados dos clientes
  const clientsData = useMemo<ClientData[]>(() => {
    if (!subscriptions || !allCalls) return []

    return subscriptions.map((subscription) => {
      // Filtrar calls desta subscription
      const subscriptionCalls = allCalls.filter(
        (c) => c.subscription_id === subscription.id
      )

      // Última call (mais recente com status completed)
      const lastCall = subscriptionCalls
        .filter((c) => c.status === 'completed')
        .sort(
          (a, b) =>
            new Date(b.scheduled_at).getTime() -
            new Date(a.scheduled_at).getTime()
        )[0]

      // Próxima call (mais próxima no futuro com status scheduled ou confirmed)
      const nextCall = subscriptionCalls
        .filter(
          (c) =>
            (c.status === 'scheduled' || c.status === 'confirmed') &&
            new Date(c.scheduled_at) > new Date()
        )
        .sort(
          (a, b) =>
            new Date(a.scheduled_at).getTime() -
            new Date(b.scheduled_at).getTime()
        )[0]

      // Avaliação média
      const evaluatedCalls = subscriptionCalls.filter(
        (c) =>
          c.evaluation &&
          typeof c.evaluation === 'object' &&
          'rating' in c.evaluation
      )

      const averageRating =
        evaluatedCalls.length > 0
          ? {
              average: (
                evaluatedCalls.reduce(
                  (sum, call) => sum + ((call.evaluation as any).rating || 0),
                  0
                ) / evaluatedCalls.length
              ).toFixed(1),
              count: evaluatedCalls.length,
            }
          : undefined

      // Calls completadas
      const completedCalls = subscription.total_calls - subscription.remaining_calls

      return {
        subscription,
        lastCall,
        nextCall,
        averageRating,
        completedCalls,
      }
    })
  }, [subscriptions, allCalls])

  // Filtrar por busca
  const filteredClients = useMemo(() => {
    let filtered = clientsData

    // Filtro por busca simples
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase()
      filtered = filtered.filter((client) =>
        client.subscription.client?.name.toLowerCase().includes(query) ||
        client.subscription.client?.email.toLowerCase().includes(query)
      )
    }

    // Filtros avançados
    if (advancedFilters.productTypes?.length) {
      filtered = filtered.filter((client) =>
        advancedFilters.productTypes!.includes(client.subscription.product?.type!)
      )
    }

    if (advancedFilters.clientRating) {
      filtered = filtered.filter((client) =>
        client.averageRating &&
        parseFloat(client.averageRating.average) >= advancedFilters.clientRating!
      )
    }

    if (advancedFilters.hasNotes) {
      // TODO: Implementar quando adicionar notas aos clientes
      filtered = filtered
    }

    if (advancedFilters.hasEvaluation) {
      filtered = filtered.filter((client) =>
        client.averageRating && client.averageRating.count > 0
      )
    }

    return filtered
  }, [clientsData, searchQuery, advancedFilters])

  // Ordenar clientes
  const sortedClients = useMemo(() => {
    const clients = [...filteredClients]

    switch (sortBy) {
      case 'name':
        return clients.sort((a, b) =>
          (a.subscription.client?.name || '').localeCompare(
            b.subscription.client?.name || ''
          )
        )
      case 'calls_remaining':
        return clients.sort(
          (a, b) => b.subscription.remaining_calls - a.subscription.remaining_calls
        )
      case 'rating':
        return clients.sort((a, b) => {
          const ratingA = parseFloat(a.averageRating?.average || '0')
          const ratingB = parseFloat(b.averageRating?.average || '0')
          return ratingB - ratingA
        })
      case 'last_call':
        return clients.sort((a, b) => {
          const dateA = a.lastCall
            ? new Date(a.lastCall.scheduled_at).getTime()
            : 0
          const dateB = b.lastCall
            ? new Date(b.lastCall.scheduled_at).getTime()
            : 0
          return dateB - dateA
        })
      default:
        return clients
    }
  }, [filteredClients, sortBy])

  // Paginação
  const totalPages = Math.ceil(sortedClients.length / itemsPerPage)
  const paginatedClients = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage
    return sortedClients.slice(startIndex, startIndex + itemsPerPage)
  }, [sortedClients, currentPage])

  // Reset página quando filtro ou ordenação mudar
  useEffect(() => {
    setCurrentPage(1)
  }, [searchQuery, sortBy])

  // Handler para abrir modal de detalhes
  const handleClientClick = (subscription: Subscription) => {
    setSelectedSubscription(subscription)
    setDetailModalOpen(true)
  }

  // Handler para abrir modal de notas
  const handleNotesClick = (subscription: Subscription) => {
    setSelectedSubscription(subscription)
    setNotesModalOpen(true)
  }

  // Handler para ações de calls (cancel/reschedule/notes/complete)
  const handleCallAction = (action: string, callId: string) => {
    const call = allCalls?.find((c) => c.id === callId)
    if (!call) return

    setSelectedCall(call)

    if (action === 'cancel') {
      setCancelModalOpen(true)
    } else if (action === 'reschedule') {
      setRescheduleModalOpen(true)
    } else if (action === 'notes') {
      setCallNotesModalOpen(true)
    } else if (action === 'complete') {
      setCompleteCallModalOpen(true)
    }
  }

  // Auth check
  if (loading) return null
  if (!user || user.role !== 'specialist') {
    navigate('/login')
    return null
  }

  const isLoading = loadingSubscriptions || loadingCalls

  return (
    <AppShell role="specialist">
      <PageHeader title="Meus Clientes" description="Gerencie sua carteira de clientes" />

      {/* Filtros e Ordenação */}
      <div className="space-y-4 mb-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <Input
            type="search"
            placeholder="Buscar cliente..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full sm:w-64"
          />
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setAdvancedSearchOpen(true)}
              className="flex items-center gap-2"
            >
              <Settings className="h-4 w-4" />
              Busca Avançada
              {hasActiveFilters && (
                <Filter className="h-3 w-3 text-primary" />
              )}
            </Button>
            <ArrowUpDown className="h-4 w-4 text-muted-foreground" />
            <Select value={sortBy} onValueChange={(value) => setSortBy(value as SortOption)}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Ordenar por" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="name">Nome (A-Z)</SelectItem>
                <SelectItem value="calls_remaining">Calls Restantes</SelectItem>
                <SelectItem value="rating">Avaliação</SelectItem>
                <SelectItem value="last_call">Última Call</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Busca Avançada */}
        <AdvancedSearch
          filters={advancedFilters}
          onFiltersChange={setAdvancedFilters}
          onReset={() => setAdvancedFilters({})}
          showClientFilters={true}
          open={advancedSearchOpen}
          onOpenChange={setAdvancedSearchOpen}
        />
      </div>

      {isLoading ? (
        /* Loading State */
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-64 bg-muted animate-pulse rounded-lg"
            />
          ))}
        </div>
      ) : sortedClients.length > 0 ? (
        <>
          {/* Lista de Clientes */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {paginatedClients.map((client) => (
              <ClientCard
                key={client.subscription.id}
                subscription={client.subscription}
                lastCall={client.lastCall}
                nextCall={client.nextCall}
                averageRating={client.averageRating}
                onClick={() => handleClientClick(client.subscription)}
                onNotesClick={() => handleNotesClick(client.subscription)}
              />
            ))}
          </div>

          {/* Paginação */}
          {totalPages > 1 && (
            <div className="flex flex-col items-center gap-4 mt-8">
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
                  disabled={currentPage === 1}
                >
                  Anterior
                </Button>
                <div className="flex items-center gap-2">
                  {totalPages <= 7 ? (
                    // Mostrar todos os botões se houver 7 ou menos páginas
                    Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                      <Button
                        key={page}
                        variant={currentPage === page ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => setCurrentPage(page)}
                        className="min-w-[40px]"
                      >
                        {page}
                      </Button>
                    ))
                  ) : (
                    // Mostrar páginas com ellipsis
                    <>
                      <Button
                        variant={currentPage === 1 ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => setCurrentPage(1)}
                        className="min-w-[40px]"
                      >
                        1
                      </Button>
                      {currentPage > 3 && (
                        <span className="text-muted-foreground">...</span>
                      )}
                      {currentPage > 2 && currentPage < totalPages - 1 && (
                        <Button
                          variant="default"
                          size="sm"
                          className="min-w-[40px]"
                        >
                          {currentPage}
                        </Button>
                      )}
                      {currentPage < totalPages - 2 && (
                        <span className="text-muted-foreground">...</span>
                      )}
                      <Button
                        variant={currentPage === totalPages ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => setCurrentPage(totalPages)}
                        className="min-w-[40px]"
                      >
                        {totalPages}
                      </Button>
                    </>
                  )}
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage((prev) => Math.min(totalPages, prev + 1))}
                  disabled={currentPage === totalPages}
                >
                  Próxima
                </Button>
              </div>
              <p className="text-sm text-muted-foreground">
                Mostrando {paginatedClients.length} de {sortedClients.length} cliente
                {sortedClients.length !== 1 ? 's' : ''}
              </p>
            </div>
          )}
        </>
      ) : searchQuery ? (
        /* Empty State - Busca sem resultados */
        <EmptyState
          icon={Search}
          title="Nenhum cliente encontrado"
          description={`Nenhum resultado para "${searchQuery}"`}
        />
      ) : (
        /* Empty State - Sem clientes */
        <EmptyState
          icon={Users}
          title="Nenhum cliente ainda"
          description="Você ainda não tem clientes na sua carteira"
        />
      )}

      {/* Modal de Detalhes */}
      <ClientDetailModal
        subscription={selectedSubscription}
        calls={
          allCalls?.filter(
            (c) => c.subscription_id === selectedSubscription?.id
          ) || []
        }
        open={detailModalOpen}
        onOpenChange={setDetailModalOpen}
        onCallAction={handleCallAction}
        onCallClick={(call) => {
          setSelectedCall(call)
          setCallDetailModalOpen(true)
        }}
      />

      {/* Modais de Ações de Calls */}
      <CancelCallModal
        call={selectedCall}
        open={cancelModalOpen}
        onOpenChange={setCancelModalOpen}
        cancelledBy="specialist"
      />

      <RescheduleCallModal
        call={selectedCall}
        open={rescheduleModalOpen}
        onOpenChange={setRescheduleModalOpen}
      />

      {/* Modal de Notas do Cliente */}
      <ClientNotesModal
        subscription={selectedSubscription}
        open={notesModalOpen}
        onOpenChange={setNotesModalOpen}
      />

      {/* Modal de Detalhes da Call */}
      <CallDetailModal
        call={selectedCall}
        open={callDetailModalOpen}
        onOpenChange={setCallDetailModalOpen}
      />

      {/* Modal de Notas da Call */}
      <CallNotesModal
        call={selectedCall}
        open={callNotesModalOpen}
        onOpenChange={setCallNotesModalOpen}
      />

      {/* Modal de Completar Call */}
      <CompleteCallModal
        call={selectedCall}
        open={completeCallModalOpen}
        onOpenChange={setCompleteCallModalOpen}
      />
    </AppShell>
  )
}
