import { useState, useRef, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Avatar } from '@/components/shared/avatar'
// import { useAuth } from '@/hooks/use-auth' // Não usado
import { useUpdateProfile, useUploadAvatar, useChangePassword } from '@/hooks/use-profile'
import { toast } from 'sonner'
import { Camera, Loader2 } from 'lucide-react'
import type { User } from '@/types'

const profileSchema = z.object({
  name: z.string().min(3, 'Nome deve ter no mínimo 3 caracteres'),
  company_name: z.string().optional().or(z.literal('')),
  phone: z.string().min(10, 'Telefone inválido').optional().or(z.literal('')),
  whatsapp_number: z.string().min(10, 'Telefone inválido').optional().or(z.literal('')),
})

const passwordSchema = z.object({
  newPassword: z.string().min(6, 'Senha deve ter no mínimo 6 caracteres'),
  confirmPassword: z.string(),
}).refine((data) => data.newPassword === data.confirmPassword, {
  message: 'As senhas não coincidem',
  path: ['confirmPassword'],
})

type ProfileForm = z.infer<typeof profileSchema>
type PasswordForm = z.infer<typeof passwordSchema>

interface ProfileSettingsProps {
  user: User
}

export function ProfileSettings({ user }: ProfileSettingsProps) {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false)
  // const { refetchUser } = useAuth() // Não usado

  const updateProfile = useUpdateProfile()
  const uploadAvatar = useUploadAvatar()
  const changePassword = useChangePassword()

  const {
    register: registerProfile,
    handleSubmit: handleSubmitProfile,
    formState: { errors: profileErrors, isDirty: isProfileDirty },
    reset: resetProfileForm,
  } = useForm<ProfileForm>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: user?.name || '',
      company_name: user?.company_name || '',
      phone: user?.phone || '',
      whatsapp_number: user?.whatsapp_number || '',
    },
  })

  const {
    register: registerPassword,
    handleSubmit: handleSubmitPassword,
    formState: { errors: passwordErrors, isSubmitting: isPasswordSubmitting },
    reset: resetPasswordForm,
  } = useForm<PasswordForm>({
    resolver: zodResolver(passwordSchema),
  })

  // Atualizar formulário quando user mudar
  useEffect(() => {
    if (user) {
      resetProfileForm({
        name: user.name || '',
        company_name: user.company_name || '',
        phone: user.phone || '',
        whatsapp_number: user.whatsapp_number || '',
      })
    }
  }, [user, resetProfileForm])

  const onSubmitProfile = async (data: ProfileForm) => {
    try {
      await updateProfile.mutateAsync({
        userId: user.id,
        ...data,
      })

      toast.success('Perfil atualizado com sucesso!')

      // Aguarda um pouco para garantir que tudo foi salvo
      await new Promise(resolve => setTimeout(resolve, 300))

      // Hard reload da página para forçar atualização de tudo
      window.location.reload()
    } catch (error) {
      console.error('Error updating profile:', error)
      toast.error('Erro ao atualizar perfil', {
        description: 'Tente novamente em alguns instantes',
      })
    }
  }

  const onSubmitPassword = async (data: PasswordForm) => {
    try {
      await changePassword.mutateAsync({
        newPassword: data.newPassword,
      })
      
      toast.success('Senha alterada com sucesso!', {
        description: 'Use a nova senha no próximo login',
      })
      
      resetPasswordForm()
    } catch (error: any) {
      console.error('❌ Erro:', error?.message)
      
      const errorMessage = error?.message || 'Erro ao alterar senha'
      
      toast.error('Erro ao alterar senha', {
        description: errorMessage,
      })
    }
  }

  const handleAvatarClick = () => {
    fileInputRef.current?.click()
  }

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    // Validar tipo de arquivo
    if (!file.type.startsWith('image/')) {
      toast.error('Arquivo inválido', {
        description: 'Selecione uma imagem (JPG, PNG, etc.)',
      })
      return
    }

    // Validar tamanho (máx 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Arquivo muito grande', {
        description: 'Tamanho máximo: 5MB',
      })
      return
    }

    setIsUploadingAvatar(true)
    try {
      const updatedUser = await uploadAvatar.mutateAsync({
        userId: user.id,
        file,
      })

      console.log('🖼️ Avatar atualizado, nova URL:', updatedUser.avatar_url)

      toast.success('Foto atualizada com sucesso!')

      // Aguarda um pouco para garantir que tudo foi salvo
      await new Promise(resolve => setTimeout(resolve, 500))

      // Hard reload da página para forçar atualização de tudo
      window.location.reload()
    } catch (error) {
      console.error('Error uploading avatar:', error)
      toast.error('Erro ao fazer upload da foto', {
        description: 'Tente novamente em alguns instantes',
      })
      setIsUploadingAvatar(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* Avatar */}
      <Card>
        <CardHeader>
          <CardTitle>Foto de Perfil</CardTitle>
          <CardDescription>
            Clique na foto para alterar
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-6">
            <div className="relative">
              <Avatar
                src={user?.avatar_url}
                name={user?.name || 'User'}
                size="xl"
              />
              <button
                type="button"
                onClick={handleAvatarClick}
                disabled={isUploadingAvatar}
                className="absolute bottom-0 right-0 rounded-full bg-primary p-2 text-primary-foreground shadow-lg hover:bg-primary/90 disabled:opacity-50"
              >
                {isUploadingAvatar ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Camera className="h-4 w-4" />
                )}
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
              />
            </div>
            <div className="flex-1">
              <p className="text-sm text-muted-foreground">
                Formatos aceitos: JPG, PNG, GIF
              </p>
              <p className="text-sm text-muted-foreground">
                Tamanho máximo: 5MB
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Dados Pessoais */}
      <Card>
        <CardHeader>
          <CardTitle>Dados Pessoais</CardTitle>
          <CardDescription>
            Atualize suas informações de contato
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmitProfile(onSubmitProfile)} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Nome Completo</Label>
              <Input
                id="name"
                {...registerProfile('name')}
                placeholder="Seu nome completo"
              />
              {profileErrors.name && (
                <p className="text-sm text-destructive">
                  {profileErrors.name.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="company_name">Nome da Empresa (opcional)</Label>
              <Input
                id="company_name"
                {...registerProfile('company_name')}
                placeholder="Nome da sua empresa"
              />
              {profileErrors.company_name && (
                <p className="text-sm text-destructive">
                  {profileErrors.company_name.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">E-mail</Label>
              <Input
                id="email"
                type="email"
                value={user?.email || ''}
                disabled
                className="bg-muted"
              />
              <p className="text-xs text-muted-foreground">
                O e-mail não pode ser alterado
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="phone">Telefone</Label>
              <Input
                id="phone"
                {...registerProfile('phone')}
                placeholder="(00) 0000-0000"
              />
              {profileErrors.phone && (
                <p className="text-sm text-destructive">
                  {profileErrors.phone.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="whatsapp_number">WhatsApp</Label>
              <Input
                id="whatsapp_number"
                {...registerProfile('whatsapp_number')}
                placeholder="(00) 00000-0000"
              />
              {profileErrors.whatsapp_number && (
                <p className="text-sm text-destructive">
                  {profileErrors.whatsapp_number.message}
                </p>
              )}
            </div>

            <Button
              type="submit"
              disabled={!isProfileDirty || updateProfile.isPending}
            >
              {updateProfile.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Salvando...
                </>
              ) : (
                'Salvar Alterações'
              )}
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Alterar Senha */}
      <Card>
        <CardHeader>
          <CardTitle>Alterar Senha</CardTitle>
          <CardDescription>
            Defina uma nova senha para sua conta
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmitPassword(onSubmitPassword)} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="newPassword">Nova Senha</Label>
              <Input
                id="newPassword"
                type="password"
                {...registerPassword('newPassword')}
                placeholder="Mínimo 6 caracteres"
              />
              {passwordErrors.newPassword && (
                <p className="text-sm text-destructive">
                  {passwordErrors.newPassword.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="confirmPassword">Confirmar Nova Senha</Label>
              <Input
                id="confirmPassword"
                type="password"
                {...registerPassword('confirmPassword')}
                placeholder="Digite a senha novamente"
              />
              {passwordErrors.confirmPassword && (
                <p className="text-sm text-destructive">
                  {passwordErrors.confirmPassword.message}
                </p>
              )}
            </div>

            <Button
              type="submit"
              disabled={isPasswordSubmitting}
              variant="outline"
            >
              {isPasswordSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Alterando...
                </>
              ) : (
                'Alterar Senha'
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
