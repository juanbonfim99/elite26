import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { AlertTriangle, Info, CheckCircle2, XCircle } from 'lucide-react'
import { cn } from '@/lib/utils'

type ModalVariant = 'destructive' | 'info' | 'success' | 'warning'

interface ConfirmModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onConfirm: () => void
  title: string
  description: string
  confirmText?: string
  cancelText?: string
  variant?: ModalVariant
}

const variantConfig: Record<ModalVariant, {
  icon: React.ComponentType<{ className?: string }>
  iconClassName: string
  confirmClassName: string
}> = {
  destructive: {
    icon: XCircle,
    iconClassName: 'text-destructive',
    confirmClassName: 'bg-destructive text-destructive-foreground hover:bg-destructive/90',
  },
  warning: {
    icon: AlertTriangle,
    iconClassName: 'text-orange-500',
    confirmClassName: 'bg-orange-500 text-white hover:bg-orange-600',
  },
  info: {
    icon: Info,
    iconClassName: 'text-blue-500',
    confirmClassName: 'bg-blue-500 text-white hover:bg-blue-600',
  },
  success: {
    icon: CheckCircle2,
    iconClassName: 'text-green-500',
    confirmClassName: 'bg-green-500 text-white hover:bg-green-600',
  },
}

export function ConfirmModal({
  open,
  onOpenChange,
  onConfirm,
  title,
  description,
  confirmText = 'Confirmar',
  cancelText = 'Cancelar',
  variant = 'info',
}: ConfirmModalProps) {
  const config = variantConfig[variant]
  const Icon = config.icon

  const handleConfirm = () => {
    onConfirm()
    onOpenChange(false)
  }

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <div className="flex items-start gap-4">
            <div className={cn('mt-0.5', config.iconClassName)}>
              <Icon className="h-6 w-6" />
            </div>
            <div className="flex-1">
              <AlertDialogTitle>{title}</AlertDialogTitle>
              <AlertDialogDescription className="mt-2">
                {description}
              </AlertDialogDescription>
            </div>
          </div>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>{cancelText}</AlertDialogCancel>
          <AlertDialogAction
            onClick={handleConfirm}
            className={config.confirmClassName}
          >
            {confirmText}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
