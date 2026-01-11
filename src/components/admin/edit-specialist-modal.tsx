import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useUpdateSpecialist, useResetSpecialistPassword } from '@/hooks/use-admin-specialists'
import { Loader2, Key } from 'lucide-react'
import { ConfirmModal } from '@/components/shared/confirm-modal'
import { useState } from 'react'
import type { User } from '@/types'

const editSpecialistSchema = z.object({
  name: z.string().min(3, 'Nome deve ter no mínimo 3 caracteres'),
  phone: z.string().optional().or(z.literal('')),
  whatsapp_number: z.string().optional().or(z.literal('')),
})

type EditSpecialistForm = z.infer<typeof editSpecialistSchema>

interface EditSpecialistModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  specialist: User | null
  onSuccess?: () => void
}

export function EditSpecialistModal({
  open,
  onOpenChange,
  specialist,
  onSuccess,
}: EditSpecialistModalProps) {
  const updateSpecialist = useUpdateSpecialist()
  const resetPassword = useResetSpecialistPassword()
  const [showResetPasswordModal, setShowResetPasswordModal] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting, isDirty },
    reset,
  } = useForm<EditSpecialistForm>({
    resolver: zodResolver(editSpecialistSchema),
    defaultValues: {
      name: '',
      phone: '',
      whatsapp_number: '',
    },
  })

  useEffect(() => {
    if (specialist && open) {
      reset({
        name: specialist.name || '',
        phone: specialist.phone || '',
        whatsapp_number: specialist.whatsapp_number || '',
      })
    }
  }, [specialist, open, reset])

  const onSubmit = async (data: EditSpecialistForm) => {
    if (!specialist) {
      console.error('❌ [EditSpecialistModal] No specialist provided')
      return
    }

    console.log('🔄 [EditSpecialistModal] Submitting form:', data)

    try {
      const updateData: any = {
        id: specialist.id,
        name: data.name,
        phone: data.phone || null,
        whatsapp_number: data.whatsapp_number || null,
      }

      console.log('📝 [EditSpecialistModal] Update data to send:', updateData)

      const result = await updateSpecialist.mutateAsync(updateData)
      console.log('✅ [EditSpecialistModal] Update successful:', result)
      onOpenChange(false)
      onSuccess?.()
    } catch (error) {
      console.error('❌ [EditSpecialistModal] Error updating specialist:', error)
      // O toast de erro já é mostrado pelo hook
    }
  }

  const handleResetPassword = async () => {
    if (!specialist?.auth_id) return

    try {
      await resetPassword.mutateAsync(specialist.auth_id)
      setShowResetPasswordModal(false)
    } catch (error) {
      console.error('Error resetting password:', error)
    }
  }

  if (!specialist) return null

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Editar Especialista</DialogTitle>
            <DialogDescription>
              Atualize os dados do especialista. O email não pode ser alterado.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Nome Completo *</Label>
              <Input
                id="name"
                {...register('name')}
                placeholder="Dr. João Silva"
                disabled={isSubmitting}
              />
              {errors.name && (
                <p className="text-sm text-destructive">{errors.name.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                value={specialist.email}
                disabled
                className="bg-muted"
              />
              <p className="text-xs text-muted-foreground">
                O email não pode ser alterado
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="phone">Telefone</Label>
              <Input
                id="phone"
                {...register('phone')}
                placeholder="(11) 99999-9999"
                disabled={isSubmitting}
              />
              {errors.phone && (
                <p className="text-sm text-destructive">{errors.phone.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="whatsapp_number">WhatsApp</Label>
              <Input
                id="whatsapp_number"
                {...register('whatsapp_number')}
                placeholder="(11) 99999-9999"
                disabled={isSubmitting}
              />
              {errors.whatsapp_number && (
                <p className="text-sm text-destructive">{errors.whatsapp_number.message}</p>
              )}
            </div>

            <div className="pt-4 border-t">
              <Button
                type="button"
                variant="outline"
                onClick={() => setShowResetPasswordModal(true)}
                disabled={isSubmitting}
                className="w-full"
              >
                <Key className="mr-2 h-4 w-4" />
                Resetar Senha
              </Button>
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={isSubmitting}
              >
                Cancelar
              </Button>
              <Button type="submit" disabled={isSubmitting || !isDirty}>
                {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Salvar Alterações
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmModal
        open={showResetPasswordModal}
        onOpenChange={setShowResetPasswordModal}
        onConfirm={handleResetPassword}
        variant="warning"
        title="Resetar Senha"
        description="Uma nova senha temporária será gerada e exibida. O especialista precisará alterá-la no próximo login."
        confirmText="Resetar Senha"
        cancelText="Cancelar"
      />
    </>
  )
}
