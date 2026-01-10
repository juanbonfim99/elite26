import { Badge } from '@/components/ui/badge'
import type { CallStatus } from '@/types'
import { cn } from '@/lib/utils'

interface CallStatusBadgeProps {
  status: CallStatus
  className?: string
}

const statusConfig: Record<CallStatus, { label: string; className: string }> = {
  scheduled: {
    label: 'Agendada',
    className: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
  },
  confirmed: {
    label: 'Confirmada',
    className: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
  },
  completed: {
    label: 'Concluída',
    className: 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200',
  },
  cancelled: {
    label: 'Cancelada',
    className: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200',
  },
  no_show: {
    label: 'Não compareceu',
    className: 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200',
  },
}

export function CallStatusBadge({ status, className }: CallStatusBadgeProps) {
  const config = statusConfig[status]

  return (
    <Badge
      variant="outline"
      className={cn('border-transparent', config.className, className)}
    >
      {config.label}
    </Badge>
  )
}
