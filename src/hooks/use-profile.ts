import { useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import type { User } from '@/types'

interface UpdateProfileData {
  userId: string
  name?: string
  whatsapp_number?: string
}

interface UploadAvatarData {
  userId: string
  file: File
}

interface ChangePasswordData {
  newPassword: string
}

export function useUpdateProfile() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ userId, ...data }: UpdateProfileData) => {
      const { data: result, error } = await supabase
        .from('users')
        .update(data)
        .eq('id', userId)
        .select()
        .single()

      if (error) throw error
      return result as User
    },
    onSuccess: () => {
      // Forçar refetch dos dados do usuário
      queryClient.invalidateQueries({ queryKey: ['user'] })
    },
  })
}

export function useUploadAvatar() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ userId, file }: UploadAvatarData) => {
      // 1. Upload do arquivo para o storage
      const fileExt = file.name.split('.').pop()
      const fileName = `${userId}-${Date.now()}.${fileExt}`
      const filePath = fileName // Não incluir 'avatars/' pois o bucket já é 'avatars'

      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(filePath, file, {
          cacheControl: '3600',
          upsert: true,
        })

      if (uploadError) throw uploadError

      // 2. Obter URL pública
      const { data: { publicUrl } } = supabase.storage
        .from('avatars')
        .getPublicUrl(filePath)

      // 3. Atualizar user com a nova URL
      const { data: result, error: updateError } = await supabase
        .from('users')
        .update({ avatar_url: publicUrl })
        .eq('id', userId)
        .select()
        .single()

      if (updateError) throw updateError
      return result as User
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user'] })
    },
  })
}

// Helper: Promise com timeout
function withTimeout<T>(promise: Promise<T>, timeoutMs: number): Promise<T> {
  return Promise.race([
    promise,
    new Promise<T>((_, reject) =>
      setTimeout(() => reject(new Error('Timeout: operação demorou muito')), timeoutMs)
    ),
  ])
}

export function useChangePassword() {
  return useMutation({
    mutationFn: async ({ newPassword }: ChangePasswordData) => {
      console.log('🔑 [1/4] Iniciando mudança de senha via SQL Function...')
      
      try {
        // Verificar sessão primeiro
        console.log('🔑 [2/4] Verificando sessão atual...')
        const { data: { session } } = await supabase.auth.getSession()
        
        if (!session) {
          console.error('❌ Sessão não encontrada!')
          throw new Error('Sessão expirada. Faça login novamente.')
        }
        
        console.log('🔑 [3/4] Chamando função SQL change_my_password...')
        
        // Usar função SQL customizada (instantâneo!)
        const { data, error } = await supabase.rpc('change_my_password', {
          new_password: newPassword
        })

        console.log('🔑 [4/4] Resposta recebida:', data)

        if (error) {
          console.error('❌ Erro na função SQL:', error)
          throw new Error('Erro ao alterar senha. Tente novamente.')
        }
        
        // Verificar resposta da função
        if (!data?.success) {
          const errorMsg = data?.error || 'Erro desconhecido'
          console.error('❌ Função retornou erro:', errorMsg)
          
          if (errorMsg.includes('no m\u00ednimo 6')) {
            throw new Error('A senha deve ter no mínimo 6 caracteres')
          }
          
          throw new Error(errorMsg)
        }
        
        console.log('✅ Senha atualizada com sucesso via SQL!')
        return data
      } catch (error: any) {
        console.error('💥 [ERROR] Exceção capturada:', error)
        throw error
      }
    },
  })
}
