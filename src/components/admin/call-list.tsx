import { useState } from 'react'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
// import { Badge } from '@/components/ui/badge' // Não usado
import { CallStatusBadge } from '@/components/calls/call-status-badge'
import { useAdminCalls } from '@/hooks/use-admin-calls'
import { useAdminSpecialists } from '@/hooks/use-admin-specialists'
import { useDebounce } from '@/hooks/use-debounce'
import { Search, Eye, ArrowRight } from 'lucide-react'
// import { X } from 'lucide-react' // Não usado
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import { EmptyState } from '@/components/shared/empty-state'
import type { Call, CallStatus } from '@/types'

interface CallListProps {
  onViewDetails: (call: Call) => void
  onTransferCall: (call: Call) => void
}

export function CallList({ onViewDetails, onTransferCall }: CallListProps) {
  const [search, setSearch] = useState('')
  const [specialistFilter, setSpecialistFilter] = useState<string>('all')
  const [statusFilter, setStatusFilter] = useState<CallStatus[]>([])
  const [dateRange, setDateRange] = useState<{ start: Date; end: Date } | undefined>()

  // Debounce na busca
  const debouncedSearch = useDebounce(search, 500)

  // Buscar especialistas para o filtro
  const { data: specialists } = useAdminSpecialists()
  const { data: calls, isLoading } = useAdminCalls({
    search: debouncedSearch,
    specialistId: specialistFilter !== 'all' ? specialistFilter : undefined,
    status: statusFilter.length > 0 ? statusFilter : undefined,
    dateRange,
  })

  if (isLoading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map((i) => (
          <Card key={i}>
            <CardContent className="p-6">
              <Skeleton className="h-20 w-full" />
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }

  // Verificar se há filtros ativos
  const hasActiveFilters = search || specialistFilter !== 'all' || statusFilter.length > 0 || dateRange

  // Função para limpar todos os filtros
  const clearFilters = () => {
    setSearch('')
    setSpecialistFilter('all')
    setStatusFilter([])
    setDateRange(undefined)
  }

  if (!calls || calls.length === 0) {
    return (
      <div className="space-y-4">
        {/* Filtros - sempre mostrar para poder limpar */}
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Buscar por participante ou assunto..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>
          <Select value={specialistFilter} onValueChange={setSpecialistFilter}>
            <SelectTrigger className="w-full sm:w-[200px]">
              <SelectValue placeholder="Especialista" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos</SelectItem>
              {specialists?.map((specialist) => (
                <SelectItem key={specialist.id} value={specialist.id}>
                  {specialist.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select
            value={statusFilter.length > 0 ? statusFilter.join(',') : 'all'}
            onValueChange={(value) => {
              if (value === 'all') {
                setStatusFilter([])
              } else {
                setStatusFilter(value.split(',') as CallStatus[])
              }
            }}
          >
            <SelectTrigger className="w-full sm:w-[200px]">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos</SelectItem>
              <SelectItem value="scheduled">Agendada</SelectItem>
              <SelectItem value="confirmed">Confirmada</SelectItem>
              <SelectItem value="completed">Concluída</SelectItem>
              <SelectItem value="cancelled">Cancelada</SelectItem>
              <SelectItem value="no_show">No-Show</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Empty State com opção de limpar filtros */}
        <EmptyState
          icon={Search}
          title="Nenhuma call encontrada"
          description={
            hasActiveFilters
              ? 'Nenhuma call corresponde aos filtros aplicados. Tente ajustar os filtros ou limpar para ver todas as calls.'
              : 'Não há calls no sistema'
          }
          action={
            hasActiveFilters
              ? {
                  label: 'Limpar Filtros',
                  onClick: clearFilters,
                }
              : undefined
          }
        />
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {/* Filtros */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Buscar por participante ou assunto..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <Select value={specialistFilter} onValueChange={setSpecialistFilter}>
          <SelectTrigger className="w-full sm:w-[200px]">
            <SelectValue placeholder="Especialista" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos</SelectItem>
            {specialists?.map((specialist) => (
              <SelectItem key={specialist.id} value={specialist.id}>
                {specialist.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select
          value={statusFilter.length > 0 ? statusFilter.join(',') : 'all'}
          onValueChange={(value) => {
            if (value === 'all') {
              setStatusFilter([])
            } else {
              setStatusFilter(value.split(',') as CallStatus[])
            }
          }}
        >
          <SelectTrigger className="w-full sm:w-[200px]">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos</SelectItem>
            <SelectItem value="scheduled">Agendada</SelectItem>
            <SelectItem value="confirmed">Confirmada</SelectItem>
            <SelectItem value="completed">Concluída</SelectItem>
            <SelectItem value="cancelled">Cancelada</SelectItem>
            <SelectItem value="no_show">No-Show</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Lista */}
      <div className="space-y-2">
        {calls.map((call) => (
          <Card key={call.id} className="hover:shadow-md transition-shadow">
            <CardContent className="p-4">
              <div className="flex flex-col gap-4">
                {/* Status e Data */}
                <div className="flex items-center gap-2">
                  <CallStatusBadge status={call.status} />
                  <time className="text-sm font-medium">
                    {format(new Date(call.scheduled_at), "d 'de' MMM yyyy 'às' HH:mm", {
                      locale: ptBR,
                    })}
                  </time>
                </div>

                {/* Informações do Participante */}
                <div className="space-y-1 text-sm">
                  <p className="font-medium">{call.participant_name}</p>
                  <p className="text-muted-foreground">{call.participant_email}</p>
                </div>

                {/* Cliente e Especialista */}
                <div className="space-y-1 text-sm">
                  {call.subscription && (
                    <p className="text-muted-foreground">
                      Cliente: {(call.subscription as any).client?.name || 'N/A'}
                    </p>
                  )}
                  {call.specialist && (
                    <p className="text-muted-foreground">
                      Especialista: {call.specialist.name}
                    </p>
                  )}
                  {call.topic && (
                    <p className="text-muted-foreground line-clamp-1">Assunto: {call.topic}</p>
                  )}
                </div>

                {/* Botões de Ação */}
                <div className="flex flex-col sm:flex-row gap-2 pt-2 border-t">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onViewDetails(call)}
                    className="w-full sm:w-auto"
                  >
                    <Eye className="mr-2 h-4 w-4" />
                    Detalhes
                  </Button>
                  {(call.status === 'scheduled' || call.status === 'confirmed') && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => onTransferCall(call)}
                      className="w-full sm:w-auto"
                    >
                      <ArrowRight className="mr-2 h-4 w-4" />
                      Transferir
                    </Button>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
