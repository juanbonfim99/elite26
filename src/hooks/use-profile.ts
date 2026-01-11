import { useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import type { User } from '@/types'

interface UpdateProfileData {
  userId: string
  name?: string
  company_name?: string
  phone?: string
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
      console.log('📝 Atualizando perfil com:', data)

      const { data: result, error } = await supabase
        .from('users')
        // @ts-ignore - Supabase type inference issue
        .update(data as any)
        .eq('id', userId)
        .select()
        .single()

      if (error) {
        console.error('❌ Erro ao atualizar perfil:', error)
        throw error
      }

      console.log('✅ Perfil atualizado:', result)
      return result as User
    },
    onSuccess: () => {
      console.log('🔄 Invalidando cache do usuário...')
      // Forçar refetch dos dados do usuário
      queryClient.invalidateQueries({ queryKey: ['user'] })
    },
  })
}

export function useUploadAvatar() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ userId, file }: UploadAvatarData) => {
      console.log('📸 Iniciando upload de avatar...')

      // 1. Deletar avatar antigo se existir
      try {
        const { data: currentUser } = await supabase
          .from('users')
          .select('avatar_url')
          .eq('id', userId)
          .single()

        const userData = currentUser as any

        if (userData?.avatar_url) {
          // Extrair filename da URL antiga
          const oldFileName = userData.avatar_url.split('/').pop()?.split('?')[0]
          if (oldFileName) {
            console.log('🗑️ Deletando avatar antigo:', oldFileName)
            await supabase.storage.from('avatars').remove([oldFileName])
          }
        }
      } catch (error) {
        console.warn('⚠️ Não foi possível deletar avatar antigo:', error)
      }

      // 2. Upload do novo arquivo
      const fileExt = file.name.split('.').pop()
      const fileName = `${userId}-${Date.now()}.${fileExt}`
      const filePath = fileName

      console.log('📤 Fazendo upload:', filePath)

      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(filePath, file, {
          cacheControl: '0', // Sem cache para evitar problemas
          upsert: false, // Sempre criar novo arquivo
        })

      if (uploadError) {
        console.error('❌ Erro no upload:', uploadError)
        throw uploadError
      }

      console.log('✅ Upload concluído:', filePath)

      // 3. Obter URL pública
      const { data: { publicUrl } } = supabase.storage
        .from('avatars')
        .getPublicUrl(filePath)

      console.log('🔗 URL pública gerada:', publicUrl)

      // 4. Atualizar user com a nova URL
      const { data: result, error: updateError } = await supabase
        .from('users')
        // @ts-ignore - Supabase type inference issue
        .update({ avatar_url: publicUrl } as any)
        .eq('id', userId)
        .select()
        .single()

      if (updateError) {
        console.error('❌ Erro ao atualizar avatar_url:', updateError)
        throw updateError
      }

      const userResult = result as any
      console.log('✅ Avatar atualizado no banco com nova URL:', userResult?.avatar_url)
      return userResult as User
    },
    onSuccess: () => {
      console.log('🔄 Invalidando cache do usuário após upload...')
      queryClient.invalidateQueries({ queryKey: ['user'] })
    },
  })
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
        } as any)

        console.log('🔑 [4/4] Resposta recebida:', data)

        if (error) {
          console.error('❌ Erro na função SQL:', error)
          throw new Error('Erro ao alterar senha. Tente novamente.')
        }
        
        // Verificar resposta da função (data é Json, precisa type assertion)
        const result = data as { success?: boolean; error?: string }
        if (!result?.success) {
          const errorMsg = result?.error || 'Erro desconhecido'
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
