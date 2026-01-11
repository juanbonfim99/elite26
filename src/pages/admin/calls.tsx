import { useState } from 'react'
import { useAuth } from '@/hooks/use-auth'
import { AppShell } from '@/components/layout/app-shell'
import { PageHeader } from '@/components/shared/page-header'
import { CallList } from '@/components/admin/call-list'
import { CallDetailsModal } from '@/components/admin/call-details-modal'
import { TransferCallModal } from '@/components/admin/transfer-call-modal'
import { useNavigate } from 'react-router-dom'
import type { Call } from '@/types'

export default function AdminCallsPage() {
  const { user, loading } = useAuth()
  const navigate = useNavigate()
  const [detailsModalOpen, setDetailsModalOpen] = useState(false)
  const [transferModalOpen, setTransferModalOpen] = useState(false)
  const [selectedCall, setSelectedCall] = useState<Call | null>(null)

  if (loading) return null
  if (!user || user.role !== 'admin') {
    navigate('/login')
    return null
  }

  const handleViewDetails = (call: Call) => {
    setSelectedCall(call)
    setDetailsModalOpen(true)
  }

  const handleTransfer = (call: Call) => {
    setSelectedCall(call)
    setTransferModalOpen(true)
  }

  return (
    <AppShell role="admin">
      <PageHeader
        title="Calls"
        description="Gerencie todas as calls do sistema"
      />

      <CallList
        onViewDetails={handleViewDetails}
        onTransferCall={handleTransfer}
      />

      <CallDetailsModal
        open={detailsModalOpen}
        onOpenChange={setDetailsModalOpen}
        call={selectedCall}
        onTransfer={() => {
          setDetailsModalOpen(false)
          handleTransfer(selectedCall!)
        }}
      />

      <TransferCallModal
        open={transferModalOpen}
        onOpenChange={setTransferModalOpen}
        call={selectedCall}
        onSuccess={() => {
          setTransferModalOpen(false)
          setSelectedCall(null)
        }}
      />
    </AppShell>
  )
}
