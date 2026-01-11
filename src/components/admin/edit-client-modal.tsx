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
import { useUpdateClient, useResetClientPassword } from '@/hooks/use-admin-clients'
import { Loader2, Key } from 'lucide-react'
import { ConfirmModal } from '@/components/shared/confirm-modal'
import { useState } from 'react'
import type { User } from '@/types'

const editClientSchema = z.object({
  name: z.string().min(3, 'Nome deve ter no mínimo 3 caracteres'),
  phone: z.string().optional().or(z.literal('')),
})

type EditClientForm = z.infer<typeof editClientSchema>

interface EditClientModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  client: User | null
  onSuccess?: () => void
}

export function EditClientModal({ open, onOpenChange, client, onSuccess }: EditClientModalProps) {
  const updateClient = useUpdateClient()
  const resetPassword = useResetClientPassword()
  const [showResetPasswordModal, setShowResetPasswordModal] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting, isDirty },
    reset,
  } = useForm<EditClientForm>({
    resolver: zodResolver(editClientSchema),
    defaultValues: {
      name: '',
      phone: '',
    },
  })

  useEffect(() => {
    if (client && open) {
      reset({
        name: client.name || '',
        phone: client.phone || '',
      })
    }
  }, [client, open, reset])

  const onSubmit = async (data: EditClientForm) => {
    if (!client) return

    try {
      await updateClient.mutateAsync({
        id: client.id,
        name: data.name,
        phone: data.phone || undefined,
      })
      onOpenChange(false)
      onSuccess?.()
    } catch (error) {
      console.error('Error updating client:', error)
    }
  }

  const handleResetPassword = async () => {
    if (!client?.auth_id) return

    try {
      await resetPassword.mutateAsync(client.auth_id)
      setShowResetPasswordModal(false)
    } catch (error) {
      console.error('Error resetting password:', error)
    }
  }

  if (!client) return null

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Editar Cliente</DialogTitle>
            <DialogDescription>
              Atualize os dados do cliente. O email não pode ser alterado.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Nome Completo *</Label>
              <Input
                id="name"
                {...register('name')}
                placeholder="João Silva"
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
                value={client.email}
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
        description="Uma nova senha temporária será gerada e exibida. O cliente precisará alterá-la no próximo login."
        confirmText="Resetar Senha"
        cancelText="Cancelar"
      />
    </>
  )
}
