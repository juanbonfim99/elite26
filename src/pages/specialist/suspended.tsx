import { useEffect } from 'react'
import { useAuth } from '@/hooks/use-auth'
import { useNavigate } from 'react-router-dom'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { AlertTriangle, LogOut } from 'lucide-react'

export default function SpecialistSuspendedPage() {
  const { user, loading, signOut } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    // Se não for especialista ou não estiver suspenso, redirecionar
    if (!loading && (!user || user.role !== 'specialist' || user.status !== 'suspended')) {
      if (user?.role === 'specialist' && user.status !== 'suspended') {
        // Especialista não suspenso, redirecionar para dashboard
        navigate('/specialist')
      } else {
        // Não é especialista ou não está logado
        navigate('/login')
      }
    }
  }, [user, loading, navigate])

  const handleSignOut = async () => {
    await signOut()
  }

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="text-center">
          <div className="mb-4 inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-primary border-r-transparent"></div>
          <p className="text-sm text-muted-foreground">Carregando...</p>
        </div>
      </div>
    )
  }

  if (!user || user.role !== 'specialist' || user.status !== 'suspended') {
    return null
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md">
        <CardContent className="p-8 text-center space-y-6">
          <div className="flex justify-center">
            <div className="rounded-full bg-red-100 dark:bg-red-900/20 p-4">
              <AlertTriangle className="h-12 w-12 text-red-600 dark:text-red-400" />
            </div>
          </div>

          <div className="space-y-2">
            <h1 className="text-2xl font-bold">Acesso Suspenso</h1>
            <p className="text-muted-foreground">
              Seu acesso ao sistema foi temporariamente suspenso.
            </p>
          </div>

          <div className="rounded-lg bg-muted p-4 text-left space-y-2">
            <p className="text-sm font-medium">O que isso significa?</p>
            <ul className="text-sm text-muted-foreground space-y-1 list-disc list-inside">
              <li>Você não pode acessar nenhuma funcionalidade do sistema</li>
              <li>Suas calls futuras foram canceladas</li>
              <li>Entre em contato com o administrador para mais informações</li>
            </ul>
          </div>

          <Button
            variant="outline"
            onClick={handleSignOut}
            className="w-full"
          >
            <LogOut className="mr-2 h-4 w-4" />
            Sair da Conta
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
