import { useState } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Avatar } from '@/components/shared/avatar'
import { Badge } from '@/components/ui/badge'
import { useAdminSpecialists } from '@/hooks/use-admin-specialists'
import { useDebounce } from '@/hooks/use-debounce'
import { useSubscriptions } from '@/hooks/use-subscriptions'
import { useCalls } from '@/hooks/use-calls'
import { Search, Edit, Eye, Plus, MoreVertical, Calendar, Settings, Filter, CheckCircle } from 'lucide-react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import { EmptyState } from '@/components/shared/empty-state'
import { cn } from '@/lib/utils'
import type { User } from '@/types'

interface SpecialistListProps {
  onViewDetails: (specialist: User) => void
  onCreateSpecialist: () => void
  onEditSpecialist: (specialist: User) => void
  onConfigureAvailability: (specialist: User) => void
  onSuspendSpecialist: (specialist: User) => void
  onReactivateSpecialist?: (specialist: User) => void
  onUnavailableSpecialist?: (specialist: User) => void
}

export function SpecialistList({
  onViewDetails,
  onCreateSpecialist,
  onEditSpecialist,
  onConfigureAvailability,
  onSuspendSpecialist,
  onReactivateSpecialist,
  onUnavailableSpecialist,
}: SpecialistListProps) {
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<'available' | 'temporarily_unavailable' | 'suspended' | undefined>()
  const debouncedSearch = useDebounce(search, 500)
  const { data: specialists, isLoading } = useAdminSpecialists({ search: debouncedSearch, status: statusFilter })

  if (isLoading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map((i) => (
          <Card key={i}>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <Skeleton className="h-12 w-12 rounded-full" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-48" />
                  <Skeleton className="h-3 w-32" />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }

  if (!specialists || specialists.length === 0) {
    const hasActiveFilters = search || statusFilter !== undefined

    const clearFilters = () => {
      setSearch('')
      setStatusFilter(undefined)
    }

    return (
      <div className="space-y-4">
        {/* Busca e Filtros - sempre mostrar para poder limpar */}
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Buscar por nome ou email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>
          <Select
            value={statusFilter || 'all'}
            onValueChange={(value) => {
              setStatusFilter(value === 'all' ? undefined : value as 'available' | 'temporarily_unavailable' | 'suspended')
            }}
          >
            <SelectTrigger className="w-full sm:w-[180px]">
              <div className="flex items-center gap-2">
                <Filter className="h-4 w-4" />
                <SelectValue placeholder="Filtrar por status" />
              </div>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos</SelectItem>
              <SelectItem value="available">Disponíveis</SelectItem>
              <SelectItem value="temporarily_unavailable">Indisponíveis</SelectItem>
              <SelectItem value="suspended">Suspensos</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <EmptyState
          icon={Search}
          title="Nenhum especialista encontrado"
          description={
            hasActiveFilters
              ? 'Nenhum especialista corresponde aos filtros aplicados. Tente ajustar os filtros ou limpar para ver todos.'
              : 'Comece criando seu primeiro especialista'
          }
          action={
            hasActiveFilters
              ? {
                  label: 'Limpar Filtros',
                  onClick: clearFilters,
                }
              : {
                  label: 'Criar Especialista',
                  onClick: onCreateSpecialist,
                }
          }
        />
      </div>
    )
  }

  const statusColors = {
    available: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
    temporarily_unavailable: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200',
    suspended: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200',
  }

  return (
    <div className="space-y-4">
      {/* Busca e Filtros */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Buscar por nome ou email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <Select
          value={statusFilter || 'all'}
          onValueChange={(value) => {
            setStatusFilter(value === 'all' ? undefined : value as 'available' | 'temporarily_unavailable' | 'suspended')
          }}
        >
          <SelectTrigger className="w-full sm:w-[180px]">
            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4" />
              <SelectValue placeholder="Filtrar por status" />
            </div>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos</SelectItem>
            <SelectItem value="available">Disponíveis</SelectItem>
            <SelectItem value="temporarily_unavailable">Indisponíveis</SelectItem>
            <SelectItem value="suspended">Suspensos</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Lista */}
      <div className="space-y-2">
        {specialists.map((specialist) => (
            <SpecialistRow
            key={specialist.id}
            specialist={specialist}
            onViewDetails={onViewDetails}
            onEdit={onEditSpecialist}
            onConfigureAvailability={onConfigureAvailability}
            onSuspend={onSuspendSpecialist}
            onReactivate={onReactivateSpecialist}
            onUnavailable={onUnavailableSpecialist}
          />
        ))}
      </div>
    </div>
  )
}

interface SpecialistRowProps {
  specialist: User
  onViewDetails: (specialist: User) => void
  onEdit: (specialist: User) => void
  onConfigureAvailability: (specialist: User) => void
  onSuspend: (specialist: User) => void
  onReactivate?: (specialist: User) => void
  onUnavailable?: (specialist: User) => void
}

function SpecialistRow({
  specialist,
  onViewDetails,
  onEdit,
  onConfigureAvailability,
  onSuspend,
  onReactivate,
  onUnavailable,
}: SpecialistRowProps) {
  const { data: subscriptions } = useSubscriptions({ specialistId: specialist.id, status: 'active' })
  const { data: calls } = useCalls({ specialistId: specialist.id })

  const activeClients = subscriptions?.length || 0
  const thisMonthCalls = calls?.filter((c) => {
    const callDate = new Date(c.scheduled_at)
    const now = new Date()
    return callDate.getMonth() === now.getMonth() && callDate.getFullYear() === now.getFullYear()
  }).length || 0

  const statusColors = {
    available: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
    temporarily_unavailable: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200',
    suspended: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200',
  }

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardContent className="p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4 flex-1 min-w-0">
            <Avatar src={specialist.avatar_url} name={specialist.name} size="md" />
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <h3 className="text-base font-medium truncate">{specialist.name}</h3>
                {specialist.status && (
                  <Badge className={cn('text-xs', statusColors[specialist.status])}>
                    {specialist.status === 'available' && 'Disponível'}
                    {specialist.status === 'temporarily_unavailable' && 'Indisponível'}
                    {specialist.status === 'suspended' && 'Suspenso'}
                  </Badge>
                )}
              </div>
              <p className="text-sm text-muted-foreground truncate">{specialist.email}</p>
              {specialist.whatsapp_number && (
                <p className="text-xs text-muted-foreground">{specialist.whatsapp_number}</p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 flex-shrink-0">
            {/* Info rápida */}
            <div className="hidden sm:flex items-center gap-4 text-sm text-muted-foreground">
              <div className="text-right">
                <div className="font-medium text-foreground">{activeClients} clientes</div>
                <div className="text-xs">{thisMonthCalls} calls este mês</div>
              </div>
            </div>

            {/* Menu de ações */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm">
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => onViewDetails(specialist)}>
                  <Eye className="mr-2 h-4 w-4" />
                  Ver Detalhes
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => onEdit(specialist)}>
                  <Edit className="mr-2 h-4 w-4" />
                  Editar
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => onConfigureAvailability(specialist)}>
                  <Calendar className="mr-2 h-4 w-4" />
                  Configurar Disponibilidade
                </DropdownMenuItem>
                {specialist.status === 'available' && onUnavailable && (
                  <DropdownMenuItem onClick={() => onUnavailable(specialist)}>
                    <Settings className="mr-2 h-4 w-4" />
                    Marcar Indisponível
                  </DropdownMenuItem>
                )}
                {specialist.status === 'suspended' && onReactivate && (
                  <DropdownMenuItem
                    onClick={() => onReactivate(specialist)}
                    className="text-green-600 dark:text-green-400"
                  >
                    <CheckCircle className="mr-2 h-4 w-4" />
                    Reativar
                  </DropdownMenuItem>
                )}
                {specialist.status !== 'suspended' && (
                  <DropdownMenuItem
                    onClick={() => onSuspend(specialist)}
                    className="text-destructive"
                  >
                    <Settings className="mr-2 h-4 w-4" />
                    Suspender
                  </DropdownMenuItem>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
