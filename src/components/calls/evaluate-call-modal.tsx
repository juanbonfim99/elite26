import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Star, Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useEvaluateCall } from '@/hooks/use-calls'
import { toast } from 'sonner'
import type { Call } from '@/types'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'

interface EvaluateCallModalProps {
  call: Call | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

const evaluationSchema = z.object({
  rating: z.number().min(1, 'Selecione uma avaliação').max(5),
  comment: z.string().min(10, 'Escreva pelo menos 10 caracteres').max(500, 'Máximo de 500 caracteres'),
})

type EvaluationData = z.infer<typeof evaluationSchema>

export function EvaluateCallModal({ call, open, onOpenChange }: EvaluateCallModalProps) {
  const [rating, setRating] = useState(0)
  const [hoveredRating, setHoveredRating] = useState(0)
  const evaluateCall = useEvaluateCall()

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
  } = useForm<EvaluationData>({
    resolver: zodResolver(evaluationSchema),
  })

  const handleRatingClick = (value: number) => {
    setRating(value)
    setValue('rating', value)
  }

  const onSubmit = async (data: EvaluationData) => {
    if (!call) return

    try {
      console.log('⭐ Avaliando call:', { callId: call.id, rating: data.rating })
      
      await evaluateCall.mutateAsync({
        callId: call.id,
        rating: data.rating,
        comment: data.comment,
      })

      toast.success('Avaliação enviada com sucesso! 🎉')
      reset()
      setRating(0)
      onOpenChange(false)
    } catch (error) {
      console.error('❌ Erro ao avaliar:', error)
      toast.error('Não foi possível enviar a avaliação. Tente novamente.')
    }
  }

  const handleClose = () => {
    reset()
    setRating(0)
    onOpenChange(false)
  }

  if (!call) return null

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Avaliar Consultoria</DialogTitle>
          <DialogDescription>
            Como foi sua experiência na call com {call.specialist?.name || 'o especialista'}?
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Info da Call */}
          <div className="rounded-lg bg-muted p-4 space-y-2">
            <p className="text-sm font-medium">
              {format(new Date(call.scheduled_at), "EEEE, dd 'de' MMMM 'às' HH:mm", { locale: ptBR })}
            </p>
            <p className="text-sm text-muted-foreground capitalize">
              {call.subscription?.product?.name || 'Consultoria'}
            </p>
          </div>

          {/* Rating (Estrelas) */}
          <div className="space-y-3">
            <Label htmlFor="rating">
              Avaliação <span className="text-red-500">*</span>
            </Label>
            <div className="flex items-center gap-2">
              {[1, 2, 3, 4, 5].map((value) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => handleRatingClick(value)}
                  onMouseEnter={() => setHoveredRating(value)}
                  onMouseLeave={() => setHoveredRating(0)}
                  className="transition-transform hover:scale-125 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 rounded"
                >
                  <Star
                    className={cn(
                      'h-10 w-10 transition-colors',
                      (hoveredRating >= value || rating >= value)
                        ? 'fill-yellow-400 text-yellow-400'
                        : 'text-gray-300 dark:text-gray-600'
                    )}
                  />
                </button>
              ))}
              {rating > 0 && (
                <span className="ml-2 text-sm font-medium">
                  {rating === 1 && '😞 Ruim'}
                  {rating === 2 && '😐 Regular'}
                  {rating === 3 && '🙂 Bom'}
                  {rating === 4 && '😊 Muito bom'}
                  {rating === 5 && '🤩 Excelente'}
                </span>
              )}
            </div>
            {errors.rating && (
              <p className="text-sm text-red-600">{errors.rating.message}</p>
            )}
          </div>

          {/* Comentário */}
          <div className="space-y-2">
            <Label htmlFor="comment">
              Comentário <span className="text-red-500">*</span>
            </Label>
            <Textarea
              id="comment"
              {...register('comment')}
              placeholder="Conte-nos mais sobre sua experiência na consultoria..."
              rows={5}
              maxLength={500}
              className={cn(errors.comment && 'border-red-500')}
            />
            {errors.comment && (
              <p className="text-sm text-red-600">{errors.comment.message}</p>
            )}
            <p className="text-xs text-muted-foreground text-right">
              Mínimo 10 caracteres, máximo 500
            </p>
          </div>

          {/* Botões */}
          <div className="flex items-center justify-between pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              disabled={evaluateCall.isPending}
            >
              Cancelar
            </Button>

            <Button
              type="submit"
              disabled={evaluateCall.isPending || rating === 0}
            >
              {evaluateCall.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Enviando...
                </>
              ) : (
                'Enviar Avaliação'
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
