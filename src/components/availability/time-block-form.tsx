import { useState, useMemo } from 'react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import type { DayOfWeek, SpecialistAvailability } from '@/types'

interface TimeBlockFormProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  dayOfWeek: DayOfWeek
  onSubmit: (data: { start_time: string; end_time: string }) => void
  existingBlocks: SpecialistAvailability[]
  initialData?: { start_time: string; end_time: string }
}

// Gerar horários de 00:00 até 23:30 em intervalos de 30 minutos
const generateAllTimeOptions = () => {
  const times: string[] = []
  for (let hour = 0; hour < 24; hour++) {
    for (let minute = 0; minute < 60; minute += 30) {
      const timeString = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`
      times.push(timeString)
    }
  }
  return times
}

const allTimeOptions = generateAllTimeOptions()

// Verificar se um horário está dentro de um bloco existente
const isTimeInBlock = (time: string, block: SpecialistAvailability): boolean => {
  return time >= block.start_time.slice(0, 5) && time < block.end_time.slice(0, 5)
}

// Verificar se um range sobrepõe blocos existentes
const hasOverlap = (
  startTime: string,
  endTime: string,
  existingBlocks: SpecialistAvailability[]
): boolean => {
  for (const block of existingBlocks) {
    const blockStart = block.start_time.slice(0, 5)
    const blockEnd = block.end_time.slice(0, 5)
    
    // Verifica sobreposição: novo inicia antes do existente terminar E novo termina depois do existente iniciar
    if (startTime < blockEnd && endTime > blockStart) {
      return true
    }
  }
  return false
}

const dayLabels: Record<DayOfWeek, string> = {
  monday: 'Segunda-feira',
  tuesday: 'Terça-feira',
  wednesday: 'Quarta-feira',
  thursday: 'Quinta-feira',
  friday: 'Sexta-feira',
  saturday: 'Sábado',
  sunday: 'Domingo',
}

export function TimeBlockForm({
  open,
  onOpenChange,
  dayOfWeek,
  onSubmit,
  existingBlocks,
  initialData,
}: TimeBlockFormProps) {
  const [startTime, setStartTime] = useState(initialData?.start_time || '')
  const [endTime, setEndTime] = useState(initialData?.end_time || '')
  const [error, setError] = useState<string | null>(null)

  // Calcular disponibilidade de cada horário de início
  const startTimeOptions = useMemo(() => {
    return allTimeOptions.map(time => ({
      value: time,
      disabled: existingBlocks.some(block => isTimeInBlock(time, block))
    }))
  }, [existingBlocks])

  // Calcular disponibilidade de cada horário de fim
  const endTimeOptions = useMemo(() => {
    if (!startTime) {
      return allTimeOptions.map(time => ({ value: time, disabled: true }))
    }
    
    return allTimeOptions.map(time => {
      // Desabilitar se for menor ou igual ao início
      if (time <= startTime) {
        return { value: time, disabled: true }
      }
      
      // Desabilitar se criar sobreposição
      const wouldOverlap = hasOverlap(startTime, time, existingBlocks)
      return { value: time, disabled: wouldOverlap }
    })
  }, [startTime, existingBlocks])

  const handleSubmit = () => {
    setError(null)

    if (!startTime || !endTime) {
      setError('Preencha todos os horários')
      return
    }

    if (endTime <= startTime) {
      setError('Horário de fim deve ser após o horário de início')
      return
    }

    // Verificar sobreposição
    if (hasOverlap(startTime, endTime, existingBlocks)) {
      setError('Este horário sobrepõe um horário já configurado')
      return
    }

    onSubmit({ start_time: startTime, end_time: endTime })
    onOpenChange(false)
    setStartTime('')
    setEndTime('')
    setError(null)
  }

  const handleOpenChange = (open: boolean) => {
    if (!open) {
      setStartTime('')
      setEndTime('')
      setError(null)
    }
    onOpenChange(open)
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>
            {initialData ? 'Editar' : 'Adicionar'} Horário
          </DialogTitle>
          <DialogDescription>
            Configure o horário disponível para {dayLabels[dayOfWeek]}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="start-time">Horário de Início</Label>
            <Select value={startTime} onValueChange={(value) => {
              setStartTime(value)
              setEndTime('') // Limpar horário de fim ao mudar início
            }}>
              <SelectTrigger id="start-time">
                <SelectValue placeholder="Selecione o horário" />
              </SelectTrigger>
              <SelectContent>
                {startTimeOptions.map(({ value, disabled }) => (
                  <SelectItem 
                    key={value} 
                    value={value}
                    disabled={disabled}
                    className={disabled ? 'text-muted-foreground opacity-50' : ''}
                  >
                    {value}
                    {disabled && ' (ocupado)'}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="end-time">Horário de Fim</Label>
            <Select 
              value={endTime} 
              onValueChange={setEndTime}
              disabled={!startTime}
            >
              <SelectTrigger id="end-time">
                <SelectValue placeholder={startTime ? "Selecione o horário" : "Escolha o início primeiro"} />
              </SelectTrigger>
              <SelectContent>
                {endTimeOptions.map(({ value, disabled }) => (
                  <SelectItem 
                    key={value} 
                    value={value}
                    disabled={disabled}
                    className={disabled ? 'text-muted-foreground opacity-50' : ''}
                  >
                    {value}
                    {disabled && value <= startTime ? '' : disabled ? ' (conflito)' : ''}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {error && (
            <p className="text-sm text-destructive">{error}</p>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => handleOpenChange(false)}>
            Cancelar
          </Button>
          <Button onClick={handleSubmit} disabled={!startTime || !endTime}>
            {initialData ? 'Salvar' : 'Adicionar'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
