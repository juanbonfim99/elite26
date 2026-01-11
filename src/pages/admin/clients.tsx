import { useState } from 'react'
import { useAuth } from '@/hooks/use-auth'
import { AppShell } from '@/components/layout/app-shell'
import { PageHeader } from '@/components/shared/page-header'
import { Button } from '@/components/ui/button'
import { ClientList } from '@/components/admin/client-list'
import { CreateClientModal } from '@/components/admin/create-client-modal'
import { EditClientModal } from '@/components/admin/edit-client-modal'
import { ClientDetailsModal } from '@/components/admin/client-details-modal'
import { CreateSubscriptionModal } from '@/components/admin/create-subscription-modal'
import { TransferClientModal } from '@/components/admin/transfer-client-modal'
import { AddCallsModal } from '@/components/admin/add-calls-modal'
import { useNavigate } from 'react-router-dom'
import { UserPlus } from 'lucide-react'
import type { User, Subscription } from '@/types'

export default function AdminClientsPage() {
  const { user, loading } = useAuth()
  const navigate = useNavigate()
  const [createModalOpen, setCreateModalOpen] = useState(false)
  const [editModalOpen, setEditModalOpen] = useState(false)
  const [detailsModalOpen, setDetailsModalOpen] = useState(false)
  const [createSubscriptionModalOpen, setCreateSubscriptionModalOpen] = useState(false)
  const [transferClientModalOpen, setTransferClientModalOpen] = useState(false)
  const [addCallsModalOpen, setAddCallsModalOpen] = useState(false)
  const [selectedClient, setSelectedClient] = useState<User | null>(null)
  const [selectedSubscription, setSelectedSubscription] = useState<Subscription | null>(null)

  if (loading) return null
  if (!user || user.role !== 'admin') {
    navigate('/login')
    return null
  }

  const handleViewDetails = (client: User) => {
    setSelectedClient(client)
    setDetailsModalOpen(true)
  }

  const handleEdit = (client: User) => {
    setSelectedClient(client)
    setEditModalOpen(true)
  }

  const handleCreateSubscription = (client: User) => {
    setSelectedClient(client)
    setCreateSubscriptionModalOpen(true)
  }

  const handleTransferSpecialist = (client: User) => {
    setSelectedClient(client)
    setTransferClientModalOpen(true)
  }

  const handleAddCalls = (subscription: Subscription) => {
    setSelectedSubscription(subscription)
    setAddCallsModalOpen(true)
  }

  return (
    <AppShell role="admin">
      <PageHeader
        title="Clientes"
        description="Gerencie todos os clientes do sistema"
        action={
          <Button onClick={() => setCreateModalOpen(true)}>
            <UserPlus className="mr-2 h-4 w-4" />
            Novo Cliente
          </Button>
        }
      />

      <ClientList
        onViewDetails={handleViewDetails}
        onCreateClient={() => setCreateModalOpen(true)}
        onEditClient={handleEdit}
        onCreateSubscription={handleCreateSubscription}
      />

      <CreateClientModal
        open={createModalOpen}
        onOpenChange={setCreateModalOpen}
        onSuccess={() => {
          setCreateModalOpen(false)
        }}
      />

      <EditClientModal
        open={editModalOpen}
        onOpenChange={setEditModalOpen}
        client={selectedClient}
        onSuccess={() => {
          setEditModalOpen(false)
          setSelectedClient(null)
        }}
      />

      <ClientDetailsModal
        open={detailsModalOpen}
        onOpenChange={setDetailsModalOpen}
        client={selectedClient}
        onEdit={() => {
          setDetailsModalOpen(false)
          handleEdit(selectedClient!)
        }}
        onCreateSubscription={() => {
          setDetailsModalOpen(false)
          handleCreateSubscription(selectedClient!)
        }}
        onTransferSpecialist={() => {
          setDetailsModalOpen(false)
          handleTransferSpecialist(selectedClient!)
        }}
      />

      <CreateSubscriptionModal
        open={createSubscriptionModalOpen}
        onOpenChange={setCreateSubscriptionModalOpen}
        clientId={selectedClient?.id}
        onSuccess={() => {
          setCreateSubscriptionModalOpen(false)
          setDetailsModalOpen(true) // Reabrir detalhes para ver a nova subscription
        }}
      />

      <TransferClientModal
        open={transferClientModalOpen}
        onOpenChange={setTransferClientModalOpen}
        client={selectedClient}
        onSuccess={() => {
          setTransferClientModalOpen(false)
          setDetailsModalOpen(true) // Reabrir detalhes para ver atualização
        }}
      />

      <AddCallsModal
        open={addCallsModalOpen}
        onOpenChange={setAddCallsModalOpen}
        subscription={selectedSubscription}
        onSuccess={() => {
          setAddCallsModalOpen(false)
          setSelectedSubscription(null)
        }}
      />
    </AppShell>
  )
}
