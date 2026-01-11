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
import { Loader2, Key, Copy, Check } from 'lucide-react'
// import { ConfirmModal } from '@/components/shared/confirm-modal' // Não usado
import { useState } from 'react'
import type { User } from '@/types'
import { toast } from 'sonner'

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
  const [newPassword, setNewPassword] = useState<string | null>(null)
  const [passwordCopied, setPasswordCopied] = useState(false)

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
      setNewPassword(null)
      setPasswordCopied(false)
      const result = await resetPassword.mutateAsync(specialist.auth_id)
      setNewPassword(result.tempPassword)
    } catch (error) {
      console.error('Error resetting password:', error)
    }
  }

  const handleCopyPassword = async () => {
    if (!newPassword) return

    try {
      await navigator.clipboard.writeText(newPassword)
      setPasswordCopied(true)
      toast.success('Senha copiada para a área de transferência!')
      setTimeout(() => setPasswordCopied(false), 2000)
    } catch (error) {
      console.error('Error copying password:', error)
      toast.error('Erro ao copiar senha')
    }
  }

  const handleCloseResetPasswordModal = (open: boolean) => {
    if (!open) {
      setNewPassword(null)
      setPasswordCopied(false)
    }
    setShowResetPasswordModal(open)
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

      <Dialog open={showResetPasswordModal} onOpenChange={handleCloseResetPasswordModal}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Resetar Senha</DialogTitle>
            <DialogDescription>
              {newPassword
                ? 'Uma nova senha temporária foi gerada. Copie-a e compartilhe com o especialista.'
                : 'Uma nova senha temporária será gerada e exibida. O especialista precisará alterá-la no próximo login.'}
            </DialogDescription>
          </DialogHeader>

          {resetPassword.isPending ? (
            <div className="flex flex-col items-center justify-center py-8 space-y-4">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
              <p className="text-sm text-muted-foreground">Gerando nova senha...</p>
            </div>
          ) : newPassword ? (
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="new-password">Nova Senha Temporária</Label>
                <div className="flex gap-2">
                  <Input
                    id="new-password"
                    value={newPassword}
                    readOnly
                    className="font-mono bg-muted"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    onClick={handleCopyPassword}
                    className="flex-shrink-0"
                  >
                    {passwordCopied ? (
                      <Check className="h-4 w-4 text-green-600" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground">
                  Clique no botão de copiar para copiar a senha para a área de transferência.
                </p>
              </div>
            </div>
          ) : (
            <div className="py-4">
              <p className="text-sm text-muted-foreground">
                Ao confirmar, uma nova senha temporária será gerada e exibida aqui.
              </p>
            </div>
          )}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => handleCloseResetPasswordModal(false)}
              disabled={resetPassword.isPending}
            >
              {newPassword ? 'Fechar' : 'Cancelar'}
            </Button>
            {!newPassword && (
              <Button
                type="button"
                onClick={handleResetPassword}
                disabled={resetPassword.isPending}
              >
                {resetPassword.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Resetar Senha
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
