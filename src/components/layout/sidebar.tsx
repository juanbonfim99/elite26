import { Link, useLocation } from 'react-router-dom'
import {
  LayoutDashboard,
  Calendar,
  Users,
  Star,
  Settings,
  UserCircle,
  Briefcase,
  BarChart3,
  CalendarClock,
  Video,
  Package,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import type { UserRole } from '@/types'

interface NavItem {
  label: string
  href: string
  icon: React.ComponentType<{ className?: string }>
}

const navigationByRole: Record<UserRole, NavItem[]> = {
  client: [
    { label: 'Dashboard', href: '/client', icon: LayoutDashboard },
    { label: 'Minhas Calls', href: '/client/calls', icon: Calendar },
    { label: 'Perfil', href: '/client/profile', icon: UserCircle },
  ],
  specialist: [
    { label: 'Dashboard', href: '/specialist', icon: LayoutDashboard },
    { label: 'Calls', href: '/specialist/calls', icon: Video },
    { label: 'Clientes', href: '/specialist/clients', icon: Users },
    { label: 'Avaliações', href: '/specialist/evaluations', icon: Star },
    { label: 'Meus Horários', href: '/specialist/availability', icon: CalendarClock },
    { label: 'Configurações', href: '/specialist/settings', icon: Settings },
  ],
  admin: [
    { label: 'Dashboard', href: '/admin', icon: LayoutDashboard },
    { label: 'Clientes', href: '/admin/clients', icon: Users },
    { label: 'Especialistas', href: '/admin/specialists', icon: Briefcase },
    { label: 'Produtos', href: '/admin/products', icon: Package },
    { label: 'Calls', href: '/admin/calls', icon: Video },
    { label: 'Métricas', href: '/admin/metrics', icon: BarChart3 },
    { label: 'Configurações', href: '/admin/settings', icon: Settings },
  ],
}

interface SidebarProps {
  role: UserRole
}

export function Sidebar({ role }: SidebarProps) {
  const location = useLocation()
  const navigation = navigationByRole[role]

  return (
    <aside className="fixed inset-y-0 left-0 z-50 hidden w-64 flex-col border-r bg-card lg:flex">
      {/* Logo */}
      <div className="flex h-16 items-center border-b px-6">
        <h1 className="text-xl font-bold tracking-tight">Meet Elite</h1>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1 overflow-y-auto p-4">
        {navigation.map((item) => {
          const Icon = item.icon
          const isActive = location.pathname === item.href

          return (
            <Link
              key={item.href}
              to={item.href}
              className={cn(
                'flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors',
                isActive
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:bg-muted hover:text-foreground'
              )}
            >
              <Icon className="h-5 w-5" />
              {item.label}
            </Link>
          )
        })}
      </nav>
    </aside>
  )
}
