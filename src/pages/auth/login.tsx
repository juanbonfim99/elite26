import { useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import { supabase } from '@/lib/supabase'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

const loginSchema = z.object({
  email: z.string().email('Email inválido'),
  password: z.string().min(6, 'Senha deve ter no mínimo 6 caracteres'),
})

type LoginForm = z.infer<typeof loginSchema>

export default function LoginPage() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const navigate = useNavigate()
  const isSubmittingRef = useRef(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
  })

  const onSubmit = async (data: LoginForm) => {
    // Previne múltiplas submissões simultâneas
    if (isSubmittingRef.current) {
      console.log('Login já em andamento, ignorando submissão duplicada')
      return
    }

    try {
      isSubmittingRef.current = true
      setLoading(true)
      setError(null)

      console.log('Iniciando login para:', data.email)

      // Sign in with Supabase Auth
      const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
        email: data.email,
        password: data.password,
      })

      if (authError) throw authError

      console.log('Login bem-sucedido, buscando dados do usuário...')

      // Get user data to determine role and status
      const { data: userData, error: userError } = await supabase
        .from('users')
        .select('role, status')
        .eq('auth_id', authData.user.id)
        .single()

      if (userError) throw userError

      if (!userData) throw new Error('Dados do usuário não encontrados')

      const user = userData as any

      console.log('Usuário encontrado, role:', user.role, 'status:', user.status)

      // Redirect based on role and status
      if (user.role === 'specialist' && user.status === 'suspended') {
        navigate('/specialist/suspended')
        return
      }

      switch (user.role) {
        case 'client':
          navigate('/client')
          break
        case 'specialist':
          navigate('/specialist')
          break
        case 'admin':
          navigate('/admin')
          break
        default:
          throw new Error('Tipo de usuário inválido')
      }
    } catch (err: any) {
      console.error('Login error:', err)
      // Ignora AbortError em dev mode (causado por StrictMode)
      if (err.message?.includes('AbortError')) {
        console.warn('AbortError detectado (provável StrictMode em dev) - ignorando')
        return
      }
      setError(err.message || 'Erro ao fazer login. Verifique suas credenciais.')
    } finally {
      setLoading(false)
      isSubmittingRef.current = false
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-muted/50 px-4">
      <Card className="w-full max-w-md">
        <CardHeader className="space-y-1 text-center">
          <CardTitle className="text-3xl font-bold tracking-tight">Meet Elite</CardTitle>
          <CardDescription>
            Entre com suas credenciais para acessar o sistema
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="seu@email.com"
                {...register('email')}
                disabled={loading}
              />
              {errors.email && (
                <p className="text-sm text-destructive">{errors.email.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Senha</Label>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                {...register('password')}
                disabled={loading}
              />
              {errors.password && (
                <p className="text-sm text-destructive">{errors.password.message}</p>
              )}
            </div>

            {error && (
              <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">
                {error}
              </div>
            )}

            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? 'Entrando...' : 'Entrar'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
