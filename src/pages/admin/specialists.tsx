import { useState } from 'react'
import { useAuth } from '@/hooks/use-auth'
import { AppShell } from '@/components/layout/app-shell'
import { PageHeader } from '@/components/shared/page-header'
import { Button } from '@/components/ui/button'
import { SpecialistList } from '@/components/admin/specialist-list'
import { CreateSpecialistModal } from '@/components/admin/create-specialist-modal'
import { EditSpecialistModal } from '@/components/admin/edit-specialist-modal'
import { SuspendSpecialistModal } from '@/components/admin/suspend-specialist-modal'
import { UnavailableSpecialistModal } from '@/components/admin/unavailable-specialist-modal'
import { SpecialistDetailsModal } from '@/components/admin/specialist-details-modal'
import { useNavigate } from 'react-router-dom'
import { UserPlus } from 'lucide-react'
import type { User } from '@/types'

export default function AdminSpecialistsPage() {
  const { user, loading } = useAuth()
  const navigate = useNavigate()
  const [createModalOpen, setCreateModalOpen] = useState(false)
  const [editModalOpen, setEditModalOpen] = useState(false)
  const [suspendModalOpen, setSuspendModalOpen] = useState(false)
  const [unavailableModalOpen, setUnavailableModalOpen] = useState(false)
  const [detailsModalOpen, setDetailsModalOpen] = useState(false)
  const [selectedSpecialist, setSelectedSpecialist] = useState<User | null>(null)

  if (loading) return null
  if (!user || user.role !== 'admin') {
    navigate('/login')
    return null
  }

  const handleEdit = (specialist: User) => {
    setSelectedSpecialist(specialist)
    setEditModalOpen(true)
  }

  const handleConfigureAvailability = (specialist: User) => {
    // TODO: Navegar para página de disponibilidade do especialista
    // Por enquanto, pode redirecionar para a página do especialista ou abrir modal
    console.log('Configure availability for:', specialist)
  }

  const handleSuspend = (specialist: User) => {
    setSelectedSpecialist(specialist)
    setSuspendModalOpen(true)
  }

  const handleUnavailable = (specialist: User) => {
    setSelectedSpecialist(specialist)
    setUnavailableModalOpen(true)
  }

  return (
    <AppShell role="admin">
      <PageHeader
        title="Especialistas"
        description="Gerencie todos os especialistas do sistema"
        action={
          <Button onClick={() => setCreateModalOpen(true)}>
            <UserPlus className="mr-2 h-4 w-4" />
            Novo Especialista
          </Button>
        }
      />

      <SpecialistList
        onViewDetails={(specialist) => {
          setSelectedSpecialist(specialist)
          setDetailsModalOpen(true)
        }}
        onCreateSpecialist={() => setCreateModalOpen(true)}
        onEditSpecialist={handleEdit}
        onConfigureAvailability={handleConfigureAvailability}
        onSuspendSpecialist={handleSuspend}
        onUnavailableSpecialist={handleUnavailable}
      />

      <CreateSpecialistModal
        open={createModalOpen}
        onOpenChange={setCreateModalOpen}
        onSuccess={() => {
          setCreateModalOpen(false)
        }}
      />

      <EditSpecialistModal
        open={editModalOpen}
        onOpenChange={setEditModalOpen}
        specialist={selectedSpecialist}
        onSuccess={() => {
          setEditModalOpen(false)
          setSelectedSpecialist(null)
        }}
      />

      <SuspendSpecialistModal
        open={suspendModalOpen}
        onOpenChange={setSuspendModalOpen}
        specialist={selectedSpecialist}
        onSuccess={() => {
          setSuspendModalOpen(false)
          setSelectedSpecialist(null)
        }}
      />

      <UnavailableSpecialistModal
        open={unavailableModalOpen}
        onOpenChange={setUnavailableModalOpen}
        specialist={selectedSpecialist}
        onSuccess={() => {
          setUnavailableModalOpen(false)
          setSelectedSpecialist(null)
        }}
      />

      <SpecialistDetailsModal
        open={detailsModalOpen}
        onOpenChange={setDetailsModalOpen}
        specialist={selectedSpecialist}
        onEdit={() => {
          setDetailsModalOpen(false)
          setEditModalOpen(true)
        }}
      />
    </AppShell>
  )
}
