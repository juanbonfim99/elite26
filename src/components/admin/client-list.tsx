import { useState } from 'react'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Avatar } from '@/components/shared/avatar'
import { Badge } from '@/components/ui/badge'
import { useAdminClients } from '@/hooks/use-admin-clients'
import { useSubscriptions } from '@/hooks/use-subscriptions'
import { useCalls } from '@/hooks/use-calls'
import { useDebounce } from '@/hooks/use-debounce'
import { Search, Edit, Eye, Plus, MoreVertical } from 'lucide-react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Skeleton } from '@/components/ui/skeleton'
import { EmptyState } from '@/components/shared/empty-state'
import type { User } from '@/types'

interface ClientListProps {
  onViewDetails: (client: User) => void
  onCreateClient: () => void
  onEditClient: (client: User) => void
  onCreateSubscription: (client: User) => void
}

export function ClientList({
  onViewDetails,
  onCreateClient,
  onEditClient,
  onCreateSubscription,
}: ClientListProps) {
  const [search, setSearch] = useState('')
  const debouncedSearch = useDebounce(search, 500)
  const { data: clients, isLoading } = useAdminClients({ search: debouncedSearch })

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

  if (!clients || clients.length === 0) {
    return (
      <div className="space-y-4">
        {/* Busca - sempre mostrar para poder limpar */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Buscar por nome ou email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>

        <EmptyState
          icon={Search}
          title="Nenhum cliente encontrado"
          description={
            search
              ? 'Nenhum cliente corresponde à busca. Tente outros termos ou limpe a busca.'
              : 'Comece criando seu primeiro cliente'
          }
          action={
            search
              ? {
                  label: 'Limpar Busca',
                  onClick: () => setSearch(''),
                }
              : {
                  label: 'Criar Cliente',
                  onClick: onCreateClient,
                }
          }
        />
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {/* Busca */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Buscar por nome ou email..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-9"
        />
      </div>

      {/* Lista */}
      <div className="space-y-2">
        {clients.map((client) => (
          <ClientRow
            key={client.id}
            client={client}
            onViewDetails={onViewDetails}
            onEdit={onEditClient}
            onCreateSubscription={onCreateSubscription}
          />
        ))}
      </div>
    </div>
  )
}

interface ClientRowProps {
  client: User
  onViewDetails: (client: User) => void
  onEdit: (client: User) => void
  onCreateSubscription: (client: User) => void
}

function ClientRow({ client, onViewDetails, onEdit, onCreateSubscription }: ClientRowProps) {
  const { data: subscriptions } = useSubscriptions({ clientId: client.id, status: 'active' })
  const { data: calls } = useCalls({ clientId: client.id })

  const activeSubscriptions = subscriptions || []
  const totalRemainingCalls = activeSubscriptions.reduce((sum, sub) => sum + sub.remaining_calls, 0)

  const upcomingCalls = calls?.filter(
    (c) => c.status === 'scheduled' || c.status === 'confirmed'
  ) || []
  const nextCall = upcomingCalls.sort(
    (a, b) => new Date(a.scheduled_at).getTime() - new Date(b.scheduled_at).getTime()
  )[0]

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardContent className="p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4 flex-1 min-w-0">
            <Avatar src={client.avatar_url} name={client.name} size="md" />
            <div className="flex-1 min-w-0">
              <h3 className="text-base font-medium truncate">{client.name}</h3>
              <p className="text-sm text-muted-foreground truncate">{client.email}</p>
              {client.phone && (
                <p className="text-xs text-muted-foreground">{client.phone}</p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 flex-shrink-0">
            {/* Info rápida */}
            <div className="hidden sm:flex items-center gap-4 text-sm text-muted-foreground">
              {activeSubscriptions.length > 0 && (
                <div className="text-right">
                  <div className="font-medium text-foreground">
                    {activeSubscriptions.length} {activeSubscriptions.length === 1 ? 'assinatura' : 'assinaturas'}
                  </div>
                  <div className="text-xs">
                    {totalRemainingCalls} calls restantes
                  </div>
                </div>
              )}
              {nextCall && (
                <div className="text-right">
                  <div className="text-xs">Próxima call</div>
                  <div className="font-medium text-foreground">
                    {format(new Date(nextCall.scheduled_at), "d 'de' MMM", { locale: ptBR })}
                  </div>
                </div>
              )}
            </div>

            {/* Menu de ações */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm">
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => onViewDetails(client)}>
                  <Eye className="mr-2 h-4 w-4" />
                  Ver Detalhes
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => onEdit(client)}>
                  <Edit className="mr-2 h-4 w-4" />
                  Editar
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => onCreateSubscription(client)}>
                  <Plus className="mr-2 h-4 w-4" />
                  Criar Subscription
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
