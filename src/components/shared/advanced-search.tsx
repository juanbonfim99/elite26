import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import { DateRangePicker } from '@/components/ui/date-range-picker'
import { Badge } from '@/components/ui/badge'
import {
  Search,
  Filter,
  X,
  Calendar,
  Clock,
  User,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import type { CallStatus, ProductType } from '@/types'
import type { CalendarDate } from '@internationalized/date'

// Tipo para RangeValue (não exportado pelo @internationalized/date)
export type RangeValue<T> = {
  start: T
  end: T
} | null

export interface SearchFilters {
  searchQuery?: string
  status?: CallStatus[]
  dateRange?: RangeValue<CalendarDate> | null
  productTypes?: ProductType[]
  timeRange?: {
    start: string
    end: string
  }
  hasNotes?: boolean
  hasEvaluation?: boolean
  rating?: number[]
  // Filtros específicos para clientes
  clientRating?: number
  clientAttendance?: boolean
}

interface AdvancedSearchProps {
  filters: SearchFilters
  onFiltersChange: (filters: SearchFilters) => void
  onReset: () => void
  showClientFilters?: boolean
  includeRatingFilter?: boolean
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function AdvancedSearch({
  filters,
  onFiltersChange,
  onReset,
  showClientFilters = false,
  includeRatingFilter = false,
  open,
  onOpenChange,
}: AdvancedSearchProps) {
  const [tempFilters, setTempFilters] = useState<SearchFilters>(filters)

  // Sincronizar tempFilters quando filters mudam
  useEffect(() => {
    setTempFilters(filters)
  }, [filters])

  const handleApplyFilters = () => {
    onFiltersChange(tempFilters)
    onOpenChange(false) // Fechar o modal automaticamente
  }

  const handleResetFilters = () => {
    const resetFilters: SearchFilters = {}
    setTempFilters(resetFilters)
    onReset()
  }

  const updateFilter = <K extends keyof SearchFilters>(
    key: K,
    value: SearchFilters[K]
  ) => {
    setTempFilters(prev => ({ ...prev, [key]: value }))
  }

  const addStatus = (status: CallStatus) => {
    const currentStatuses = tempFilters.status || []
    if (!currentStatuses.includes(status)) {
      updateFilter('status', [...currentStatuses, status])
    }
  }

  const removeStatus = (status: CallStatus) => {
    const currentStatuses = tempFilters.status || []
    updateFilter('status', currentStatuses.filter(s => s !== status))
  }

  const addProductType = (type: ProductType) => {
    const currentTypes = tempFilters.productTypes || []
    if (!currentTypes.includes(type)) {
      updateFilter('productTypes', [...currentTypes, type])
    }
  }

  const removeProductType = (type: ProductType) => {
    const currentTypes = tempFilters.productTypes || []
    updateFilter('productTypes', currentTypes.filter(t => t !== type))
  }

  const statusOptions: { value: CallStatus; label: string; color: string }[] = [
    { value: 'scheduled', label: 'Agendada', color: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200' },
    { value: 'confirmed', label: 'Confirmada', color: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' },
    { value: 'completed', label: 'Concluída', color: 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200' },
    { value: 'cancelled', label: 'Cancelada', color: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200' },
    { value: 'no_show', label: 'Faltou', color: 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200' },
  ]

  const productTypeOptions: { value: ProductType; label: string }[] = [
    { value: 'individual', label: 'Individual' },
    { value: 'business', label: 'Empresarial' },
  ]

  const hasActiveFilters = Object.keys(filters).some(key => {
    const value = filters[key as keyof SearchFilters]
    if (Array.isArray(value)) return value.length > 0
    if (key === 'dateRange' && value) {
      const range = value as RangeValue<CalendarDate> | null
      return range?.start || range?.end
    }
    return value !== undefined && value !== ''
  })

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto" style={{ overflowX: 'visible' }}>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Filter className="h-5 w-5" />
            Busca Avançada
            {hasActiveFilters && (
              <Badge variant="secondary" className="text-xs">
                Filtros ativos
              </Badge>
            )}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* Busca por texto */}
          <div className="space-y-2">
            <Label htmlFor="search-query" className="text-sm font-medium">
              Buscar por nome, email ou assunto
            </Label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                id="search-query"
                type="search"
                placeholder="Digite para buscar..."
                value={tempFilters.searchQuery || ''}
                onChange={(e) => updateFilter('searchQuery', e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          {/* Status das calls */}
          <div className="space-y-2">
            <Label className="text-sm font-medium">Status das Calls</Label>
            <div className="flex flex-wrap gap-2">
              {statusOptions.map((option) => {
                const isSelected = tempFilters.status?.includes(option.value)
                return (
                  <Button
                    key={option.value}
                    variant={isSelected ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => isSelected ? removeStatus(option.value) : addStatus(option.value)}
                    className={cn(
                      'h-8 text-xs',
                      isSelected && option.color
                    )}
                  >
                    {option.label}
                    {isSelected && <X className="h-3 w-3 ml-1" />}
                  </Button>
                )
              })}
            </div>
          </div>

          {/* Tipos de produto */}
          <div className="space-y-2">
            <Label className="text-sm font-medium">Tipo de Produto</Label>
            <div className="flex flex-wrap gap-2">
              {productTypeOptions.map((option) => {
                const isSelected = tempFilters.productTypes?.includes(option.value)
                return (
                  <Button
                    key={option.value}
                    variant={isSelected ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => isSelected ? removeProductType(option.value) : addProductType(option.value)}
                    className="h-8 text-xs"
                  >
                    {option.label}
                    {isSelected && <X className="h-3 w-3 ml-1" />}
                  </Button>
                )
              })}
            </div>
          </div>

          {/* Período */}
          <div className="space-y-2">
            <Label className="text-sm font-medium flex items-center gap-2">
              <Calendar className="h-4 w-4" />
              Período
            </Label>
            <DateRangePicker
              value={tempFilters.dateRange || null}
              onChange={(dateRange) => updateFilter('dateRange', dateRange)}
            />
          </div>

          {/* Horário */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="start-time" className="text-sm font-medium flex items-center gap-2">
                <Clock className="h-4 w-4" />
                Horário inicial
              </Label>
              <Input
                id="start-time"
                type="time"
                value={tempFilters.timeRange?.start || ''}
                onChange={(e) => updateFilter('timeRange', {
                  start: e.target.value,
                  end: tempFilters.timeRange?.end || '23:59'
                })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="end-time" className="text-sm font-medium">
                Horário final
              </Label>
              <Input
                id="end-time"
                type="time"
                value={tempFilters.timeRange?.end || ''}
                onChange={(e) => updateFilter('timeRange', {
                  start: tempFilters.timeRange?.start || '00:00',
                  end: e.target.value
                })}
              />
            </div>
          </div>

          {/* Filtros específicos para clientes */}
          {showClientFilters && (
            <>
              {/* Avaliação mínima */}
              <div className="space-y-2">
                <Label className="text-sm font-medium flex items-center gap-2">
                  <User className="h-4 w-4" />
                  Avaliação mínima (estrelas)
                </Label>
                <Select
                  value={tempFilters.clientRating?.toString() || 'all'}
                  onValueChange={(value) => updateFilter('clientRating', value === 'all' ? undefined : parseInt(value))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Qualquer avaliação" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Qualquer avaliação</SelectItem>
                    <SelectItem value="1">1+ estrelas</SelectItem>
                    <SelectItem value="2">2+ estrelas</SelectItem>
                    <SelectItem value="3">3+ estrelas</SelectItem>
                    <SelectItem value="4">4+ estrelas</SelectItem>
                    <SelectItem value="5">5 estrelas</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Filtros especiais */}
              <div className="space-y-2">
                <Label className="text-sm font-medium">Filtros Especiais</Label>
                <div className="flex flex-wrap gap-2">
                  <Button
                    variant={tempFilters.hasNotes ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => updateFilter('hasNotes', !tempFilters.hasNotes)}
                    className="h-8 text-xs"
                  >
                    Tem notas
                    {tempFilters.hasNotes && <X className="h-3 w-3 ml-1" />}
                  </Button>
                  <Button
                    variant={tempFilters.hasEvaluation ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => updateFilter('hasEvaluation', !tempFilters.hasEvaluation)}
                    className="h-8 text-xs"
                  >
                    Avaliada
                    {tempFilters.hasEvaluation && <X className="h-3 w-3 ml-1" />}
                  </Button>
                  <Button
                    variant={tempFilters.clientAttendance === true ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => updateFilter('clientAttendance',
                      tempFilters.clientAttendance === true ? undefined : true
                    )}
                    className="h-8 text-xs"
                  >
                    Boa frequência
                    {tempFilters.clientAttendance === true && <X className="h-3 w-3 ml-1" />}
                  </Button>
                </div>
              </div>

              {/* Filtros de Avaliação */}
              {includeRatingFilter && (
                <div className="space-y-2">
                  <Label className="text-sm font-medium">Avaliação (Estrelas)</Label>
                  <div className="flex flex-wrap gap-2">
                    {[5, 4, 3, 2, 1].map((rating) => {
                      const isSelected = tempFilters.rating?.includes(rating)
                      return (
                        <Button
                          key={rating}
                          variant={isSelected ? 'default' : 'outline'}
                          size="sm"
                          onClick={() => {
                            const current = tempFilters.rating || []
                            const newRating = isSelected
                              ? current.filter(r => r !== rating)
                              : [...current, rating]
                            updateFilter('rating', newRating.length > 0 ? newRating : undefined)
                          }}
                          className="h-8 text-xs"
                        >
                          {rating} ⭐
                          {isSelected && <X className="h-3 w-3 ml-1" />}
                        </Button>
                      )
                    })}
                  </div>
                </div>
              )}
            </>
          )}

          {/* Ações */}
          <DialogFooter className="flex flex-col sm:flex-row gap-2">
            <Button onClick={handleResetFilters} variant="outline" className="flex-1">
              Limpar Tudo
            </Button>
            <Button onClick={handleApplyFilters} className="flex-1">
              Aplicar Filtros
            </Button>
          </DialogFooter>
        </div>
      </DialogContent>
    </Dialog>
  )
}