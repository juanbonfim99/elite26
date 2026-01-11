import { useState } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { useAdminProducts } from '@/hooks/use-admin-products'
import { useDebounce } from '@/hooks/use-debounce'
import { Search, Edit, Package, Filter } from 'lucide-react'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import { EmptyState } from '@/components/shared/empty-state'
import { cn } from '@/lib/utils'
import type { Product } from '@/types'

interface ProductListProps {
  onEditProduct: (product: Product) => void
  onCreateProduct: () => void
}

export function ProductList({
  onEditProduct,
  onCreateProduct,
}: ProductListProps) {
  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState<'individual' | 'business' | 'all'>('all')
  const [statusFilter, setStatusFilter] = useState<'active' | 'inactive' | 'all'>('all')
  const debouncedSearch = useDebounce(search, 500)
  const { data: products, isLoading } = useAdminProducts()

  const filteredProducts = products?.filter((product) => {
    const matchesSearch = !debouncedSearch || 
      product.name.toLowerCase().includes(debouncedSearch.toLowerCase()) ||
      product.description?.toLowerCase().includes(debouncedSearch.toLowerCase())
    
    const matchesType = typeFilter === 'all' || product.type === typeFilter
    const matchesStatus = statusFilter === 'all' || 
      (statusFilter === 'active' && product.is_active) ||
      (statusFilter === 'inactive' && !product.is_active)

    return matchesSearch && matchesType && matchesStatus
  })

  if (isLoading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map((i) => (
          <Card key={i}>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <Skeleton className="h-12 w-12 rounded-lg" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-48" />
                  <Skeleton className="h-3 w-32" />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }

  if (!filteredProducts || filteredProducts.length === 0) {
    const hasActiveFilters = search || typeFilter !== 'all' || statusFilter !== 'all'

    const clearFilters = () => {
      setSearch('')
      setTypeFilter('all')
      setStatusFilter('all')
    }

    return (
      <EmptyState
        icon={Package}
        title={hasActiveFilters ? 'Nenhum produto encontrado' : 'Nenhum produto cadastrado'}
        description={
          hasActiveFilters
            ? 'Tente ajustar os filtros para encontrar produtos.'
            : 'Comece criando seu primeiro produto.'
        }
        action={
          hasActiveFilters
            ? {
                label: 'Limpar Filtros',
                onClick: clearFilters,
                variant: 'outline' as const,
              }
            : {
                label: 'Criar Produto',
                onClick: onCreateProduct,
              }
        }
      />
    )
  }

  return (
    <div className="space-y-4">
      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Buscar produtos..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select value={typeFilter} onValueChange={(value: any) => setTypeFilter(value)}>
          <SelectTrigger className="w-full sm:w-[180px]">
            <Filter className="mr-2 h-4 w-4" />
            <SelectValue placeholder="Tipo" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos os tipos</SelectItem>
            <SelectItem value="individual">Individual</SelectItem>
            <SelectItem value="business">Empresarial</SelectItem>
          </SelectContent>
        </Select>
        <Select value={statusFilter} onValueChange={(value: any) => setStatusFilter(value)}>
          <SelectTrigger className="w-full sm:w-[180px]">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos os status</SelectItem>
            <SelectItem value="active">Ativo</SelectItem>
            <SelectItem value="inactive">Inativo</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Products List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredProducts.map((product) => (
          <Card
            key={product.id}
            className={cn(
              'hover:shadow-md transition-shadow cursor-pointer',
              !product.is_active && 'opacity-60'
            )}
          >
            <CardContent className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center">
                    <Package className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-lg">{product.name}</h3>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge variant={product.type === 'individual' ? 'default' : 'secondary'}>
                        {product.type === 'individual' ? 'Individual' : 'Empresarial'}
                      </Badge>
                      <Badge variant={product.is_active ? 'default' : 'outline'}>
                        {product.is_active ? 'Ativo' : 'Inativo'}
                      </Badge>
                    </div>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => onEditProduct(product)}
                >
                  <Edit className="h-4 w-4" />
                </Button>
              </div>

              {product.description && (
                <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
                  {product.description}
                </p>
              )}

              <div className="grid grid-cols-2 gap-4 pt-4 border-t">
                <div>
                  <p className="text-xs text-muted-foreground">Total de Calls</p>
                  <p className="text-lg font-semibold">{product.total_calls}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Intervalo</p>
                  <p className="text-lg font-semibold">{product.days_between_calls} dias</p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
