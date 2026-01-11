import { useState } from 'react'
import { useAuth } from '@/hooks/use-auth'
import { AppShell } from '@/components/layout/app-shell'
import { PageHeader } from '@/components/shared/page-header'
import { Button } from '@/components/ui/button'
import { ProductList } from '@/components/admin/product-list'
import { CreateProductModal } from '@/components/admin/create-product-modal'
import { EditProductModal } from '@/components/admin/edit-product-modal'
import { useNavigate } from 'react-router-dom'
import { PackagePlus } from 'lucide-react'
import type { Product } from '@/types'

export default function AdminProductsPage() {
  const { user, loading } = useAuth()
  const navigate = useNavigate()
  const [createModalOpen, setCreateModalOpen] = useState(false)
  const [editModalOpen, setEditModalOpen] = useState(false)
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)

  if (loading) return null
  if (!user || user.role !== 'admin') {
    navigate('/login')
    return null
  }

  const handleEdit = (product: Product) => {
    setSelectedProduct(product)
    setEditModalOpen(true)
  }

  return (
    <AppShell role="admin">
      <PageHeader
        title="Produtos"
        description="Gerencie todos os produtos do sistema"
        action={
          <Button onClick={() => setCreateModalOpen(true)}>
            <PackagePlus className="mr-2 h-4 w-4" />
            Novo Produto
          </Button>
        }
      />

      <ProductList
        onEditProduct={handleEdit}
        onCreateProduct={() => setCreateModalOpen(true)}
      />

      <CreateProductModal
        open={createModalOpen}
        onOpenChange={setCreateModalOpen}
        onSuccess={() => {
          setCreateModalOpen(false)
        }}
      />

      <EditProductModal
        open={editModalOpen}
        onOpenChange={setEditModalOpen}
        product={selectedProduct}
        onSuccess={() => {
          setEditModalOpen(false)
          setSelectedProduct(null)
        }}
      />
    </AppShell>
  )
}
