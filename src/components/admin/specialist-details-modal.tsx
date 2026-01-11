import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { Avatar } from '@/components/shared/avatar'
import { useSpecialistDetailedMetrics } from '@/hooks/use-specialist-detailed-metrics'
import { Phone, Mail, Edit, BarChart3, Star, PhoneCall, Users, TrendingUp } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { cn } from '@/lib/utils'
import { today, startOfMonth, endOfMonth, getLocalTimeZone } from '@internationalized/date'
import type { User } from '@/types'

interface SpecialistDetailsModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  specialist: User | null
  onEdit?: () => void
}

export function SpecialistDetailsModal({
  open,
  onOpenChange,
  specialist,
  onEdit,
}: SpecialistDetailsModalProps) {
  const navigate = useNavigate()
  
  // Buscar métricas do especialista (mês atual)
  const now = today(getLocalTimeZone())
  const monthStart = startOfMonth(now)
  const monthEnd = endOfMonth(now)
  
  const { data: metrics, isLoading: loadingMetrics } = useSpecialistDetailedMetrics({
    specialistId: specialist?.id || '',
    dateRange: {
      start: monthStart,
      end: monthEnd,
    },
  })

  const statusColors = {
    available: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
    temporarily_unavailable: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200',
    suspended: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200',
  }

  if (!specialist) return null

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl h-[100vh] sm:h-[90vh] overflow-x-hidden w-full sm:w-full m-0 sm:m-0 rounded-none sm:rounded-lg flex flex-col">
        <DialogHeader className="flex-shrink-0">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4 min-w-0 flex-1">
              <Avatar src={specialist.avatar_url} name={specialist.name} size="lg" className="flex-shrink-0" />
              <div className="min-w-0 flex-1">
                <DialogTitle className="truncate">{specialist.name}</DialogTitle>
                <p className="text-sm text-muted-foreground mt-1 truncate">{specialist.email}</p>
                {specialist.status && (
                  <Badge className={cn('text-xs mt-2', statusColors[specialist.status])}>
                    {specialist.status === 'available' && 'Disponível'}
                    {specialist.status === 'temporarily_unavailable' && 'Indisponível'}
                    {specialist.status === 'suspended' && 'Suspenso'}
                  </Badge>
                )}
              </div>
            </div>
            {onEdit && (
              <Button variant="outline" size="sm" onClick={onEdit} className="w-full sm:w-auto flex-shrink-0">
                <Edit className="mr-2 h-4 w-4" />
                Editar
              </Button>
            )}
          </div>
        </DialogHeader>

        <div className="space-y-6 mt-6 overflow-x-hidden flex-1 overflow-y-auto min-h-0 px-1">
          {/* Informações de Contato */}
          <Card>
            <CardContent className="p-4">
              <h3 className="text-sm font-semibold mb-3">Informações de Contato</h3>
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm min-w-0">
                  <Mail className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                  <span className="truncate">{specialist.email}</span>
                </div>
                {specialist.phone && (
                  <div className="flex items-center gap-2 text-sm min-w-0">
                    <Phone className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                    <span className="truncate">{specialist.phone}</span>
                  </div>
                )}
                {specialist.whatsapp_number && (
                  <div className="flex items-center gap-2 text-sm min-w-0">
                    <Phone className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                    <span className="truncate">WhatsApp: {specialist.whatsapp_number}</span>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Métricas Gerais */}
          <Card>
            <CardContent className="p-4">
              <h3 className="text-sm font-semibold mb-4">Métricas Gerais (Mês Atual)</h3>
              {loadingMetrics ? (
                <div className="text-sm text-muted-foreground">Carregando métricas...</div>
              ) : metrics ? (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <div className="flex flex-col items-center justify-center p-4 border rounded-lg text-center">
                    <PhoneCall className="h-5 w-5 text-muted-foreground mb-2" />
                    <p className="text-sm text-muted-foreground">Total de Calls</p>
                    <p className="text-2xl font-bold mt-1">{metrics.totalCalls}</p>
                  </div>
                  <div className="flex flex-col items-center justify-center p-4 border rounded-lg text-center">
                    <Star className="h-5 w-5 text-muted-foreground mb-2" />
                    <p className="text-sm text-muted-foreground">Avaliação Média</p>
                    <p className="text-2xl font-bold mt-1">{metrics.avgRating}</p>
                  </div>
                  <div className="flex flex-col items-center justify-center p-4 border rounded-lg text-center">
                    <TrendingUp className="h-5 w-5 text-muted-foreground mb-2" />
                    <p className="text-sm text-muted-foreground">Comparecimento</p>
                    <p className="text-2xl font-bold mt-1">{metrics.attendanceRate}%</p>
                  </div>
                  <div className="flex flex-col items-center justify-center p-4 border rounded-lg text-center">
                    <Users className="h-5 w-5 text-muted-foreground mb-2" />
                    <p className="text-sm text-muted-foreground">Clientes Ativos</p>
                    <p className="text-2xl font-bold mt-1">{metrics.activeClients}</p>
                  </div>
                </div>
              ) : (
                <div className="text-sm text-muted-foreground">Nenhuma métrica disponível</div>
              )}
            </CardContent>
          </Card>

          {/* Botão Ver Métricas */}
          <div className="flex justify-center">
            <Button
              variant="default"
              size="lg"
              onClick={() => {
                onOpenChange(false)
                navigate(`/admin/metrics/${specialist.id}`)
              }}
              className="w-full sm:w-auto"
            >
              <BarChart3 className="mr-2 h-5 w-5" />
              Ver Métricas Detalhadas
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
