import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { z } from 'zod'

const participantSchema = z.object({
  name: z.string().min(3, 'Nome deve ter no mínimo 3 caracteres'),
  email: z.string().email('Email inválido'),
})

interface ParticipantFormProps {
  clientName: string
  clientEmail: string
  productType: 'individual' | 'business'
  onBack: () => void
  onNext: (data: {
    is_client_participating: boolean
    participant_name: string
    participant_email: string
  }) => void
  isSpecialistBooking?: boolean
}

export function ParticipantForm({
  clientName,
  clientEmail,
  productType,
  onBack,
  onNext,
  isSpecialistBooking = false,
}: ParticipantFormProps) {
  const [participantType, setParticipantType] = useState<'self' | 'other'>('self')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [errors, setErrors] = useState<{ name?: string; email?: string }>({})

  const handleNext = () => {
    // Se for o próprio cliente, não precisa validar
    if (participantType === 'self') {
      onNext({
        is_client_participating: true,
        participant_name: clientName,
        participant_email: clientEmail,
      })
      return
    }

    // Validar campos se for outra pessoa
    const result = participantSchema.safeParse({ name, email })

    if (!result.success) {
      const fieldErrors: { name?: string; email?: string } = {}
      result.error.errors.forEach((err) => {
        if (err.path[0] === 'name') fieldErrors.name = err.message
        if (err.path[0] === 'email') fieldErrors.email = err.message
      })
      setErrors(fieldErrors)
      return
    }

    setErrors({})
    onNext({
      is_client_participating: false,
      participant_name: name,
      participant_email: email,
    })
  }

  // Produto Business sempre indica outra pessoa
  const showSelfOption = productType === 'individual'

  return (
    <Card>
      <CardHeader>
        <CardTitle>Quem vai participar da call?</CardTitle>
        <CardDescription>
          {isSpecialistBooking
            ? 'Indique quem irá participar desta call'
            : showSelfOption
            ? 'Você pode participar ou indicar outra pessoa'
            : 'Indique quem irá participar desta call'}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {showSelfOption && !isSpecialistBooking && (
          <RadioGroup value={participantType} onValueChange={(v) => setParticipantType(v as any)}>
            <div className="flex items-center space-x-2 p-4 rounded-lg border-2 border-border hover:border-primary transition-colors">
              <RadioGroupItem value="self" id="self" />
              <Label htmlFor="self" className="flex-1 cursor-pointer">
                <div>
                  <p className="font-medium">Eu vou participar</p>
                  <p className="text-sm text-muted-foreground">{clientEmail}</p>
                </div>
              </Label>
            </div>

            <div className="flex items-center space-x-2 p-4 rounded-lg border-2 border-border hover:border-primary transition-colors">
              <RadioGroupItem value="other" id="other" />
              <Label htmlFor="other" className="flex-1 cursor-pointer">
                <div>
                  <p className="font-medium">Indicar outra pessoa</p>
                  <p className="text-sm text-muted-foreground">
                    Alguém da sua equipe ou empresa
                  </p>
                </div>
              </Label>
            </div>
          </RadioGroup>
        )}

        {(participantType === 'other' || !showSelfOption || isSpecialistBooking) && (
          <div className="space-y-4 pt-4 border-t">
            <div className="space-y-2">
              <Label htmlFor="name">Nome completo</Label>
              <Input
                id="name"
                placeholder="Ex: Maria Silva"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className={errors.name ? 'border-red-500' : ''}
              />
              {errors.name && <p className="text-xs text-red-500">{errors.name}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="Ex: maria@empresa.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={errors.email ? 'border-red-500' : ''}
              />
              {errors.email && <p className="text-xs text-red-500">{errors.email}</p>}
            </div>
          </div>
        )}

        <div className="flex items-center justify-between pt-4">
          <Button variant="outline" onClick={onBack}>
            <ChevronLeft className="mr-2 h-4 w-4" />
            Voltar
          </Button>
          <Button onClick={handleNext}>
            Próximo
            <ChevronRight className="ml-2 h-4 w-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
