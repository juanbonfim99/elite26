import { useEffect, useState, useRef } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useGoogleOAuth } from '@/hooks/use-google-oauth'
import { useAuth } from '@/hooks/use-auth'
import { toast } from 'sonner'
import { Loader2, CheckCircle2, XCircle } from 'lucide-react'

export default function OAuthCallbackPage() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const { exchangeToken } = useGoogleOAuth()
  const { refetchUser } = useAuth()
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading')
  const [errorMessage, setErrorMessage] = useState('')
  const hasRun = useRef(false) // ⚠️ PROTEÇÃO CONTRA LOOP

  useEffect(() => {
    // 🛡️ Prevenir execução múltipla
    if (hasRun.current) return
    hasRun.current = true

    const handleCallback = async () => {
      // Pegar code e state (userId) da URL
      const code = searchParams.get('code')
      const state = searchParams.get('state') // userId
      const error = searchParams.get('error')

      if (error) {
        console.error('OAuth error:', error)
        setStatus('error')
        setErrorMessage('Autorização cancelada ou negada')
        toast.error('Autorização cancelada')
        
        setTimeout(() => {
          navigate('/specialist/settings')
        }, 3000)
        return
      }

      if (!code || !state) {
        console.error('Missing code or state')
        setStatus('error')
        setErrorMessage('Parâmetros inválidos na URL')
        toast.error('Erro no callback OAuth')
        
        setTimeout(() => {
          navigate('/specialist/settings')
        }, 3000)
        return
      }

      try {
        console.log('🔄 Trocando authorization code por tokens...')
        
        const result = await exchangeToken.mutateAsync({
          code,
          userId: state,
        })

        console.log('✅ Resposta da Edge Function:', result)
        console.log('✅ Google Calendar conectado!')
        setStatus('success')
        
        // Refetch user data
        await refetchUser()
        
        toast.success('Google Calendar conectado com sucesso!', {
          description: 'Suas calls serão sincronizadas automaticamente',
        })

        // Redirecionar para configurações após 2 segundos
        setTimeout(() => {
          navigate('/specialist/settings')
        }, 2000)
      } catch (error: any) {
        console.error('❌ Erro ao conectar Google Calendar:', error)
        console.error('❌ Error details:', error?.context?.body)
        setStatus('error')
        
        // Tentar extrair mensagem de erro da Edge Function
        let detailedError = 'Erro ao conectar Google Calendar'
        if (error?.context?.body) {
          try {
            const errorBody = typeof error.context.body === 'string' 
              ? JSON.parse(error.context.body) 
              : error.context.body
            detailedError = errorBody?.error || detailedError
          } catch (e) {
            console.error('Failed to parse error body')
          }
        }
        
        setErrorMessage(detailedError)
        
        toast.error('Erro ao conectar Google Calendar', {
          description: detailedError,
        })

        setTimeout(() => {
          navigate('/specialist/settings')
        }, 3000)
      }
    }

    handleCallback()
  }, []) // ⚠️ ARRAY VAZIO - executa apenas 1x

  return (
    <div className="flex min-h-screen items-center justify-center bg-background">
      <div className="mx-auto max-w-md text-center space-y-6 p-6">
        {status === 'loading' && (
          <>
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
            <div>
              <h1 className="text-2xl font-bold">Conectando Google Calendar...</h1>
              <p className="mt-2 text-muted-foreground">
                Aguarde enquanto finalizamos a conexão
              </p>
            </div>
          </>
        )}

        {status === 'success' && (
          <>
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-100 dark:bg-green-900">
              <CheckCircle2 className="h-8 w-8 text-green-600 dark:text-green-400" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-green-600 dark:text-green-400">
                Conectado com sucesso!
              </h1>
              <p className="mt-2 text-muted-foreground">
                Suas calls serão sincronizadas automaticamente
              </p>
              <p className="mt-4 text-sm text-muted-foreground">
                Redirecionando...
              </p>
            </div>
          </>
        )}

        {status === 'error' && (
          <>
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-100 dark:bg-red-900">
              <XCircle className="h-8 w-8 text-red-600 dark:text-red-400" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-red-600 dark:text-red-400">
                Erro ao conectar
              </h1>
              <p className="mt-2 text-muted-foreground">
                {errorMessage}
              </p>
              <p className="mt-4 text-sm text-muted-foreground">
                Redirecionando de volta...
              </p>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
