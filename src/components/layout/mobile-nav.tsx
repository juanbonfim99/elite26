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
  MoreHorizontal,
  Package,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import type { UserRole } from '@/types'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

interface NavItem {
  label: string
  href: string
  icon: React.ComponentType<{ className?: string }>
}

interface NavigationConfig {
  primary: NavItem[]
  secondary: NavItem[]
}

const navigationByRole: Record<UserRole, NavigationConfig> = {
  client: {
    primary: [
      { label: 'Dashboard', href: '/client', icon: LayoutDashboard },
      { label: 'Minhas Calls', href: '/client/calls', icon: Calendar },
      { label: 'Perfil', href: '/client/profile', icon: UserCircle },
    ],
    secondary: [],
  },
  specialist: {
    primary: [
      { label: 'Dashboard', href: '/specialist', icon: LayoutDashboard },
      { label: 'Calls', href: '/specialist/calls', icon: Video },
      { label: 'Clientes', href: '/specialist/clients', icon: Users },
    ],
    secondary: [
      { label: 'Avaliações', href: '/specialist/evaluations', icon: Star },
      { label: 'Meus Horários', href: '/specialist/availability', icon: CalendarClock },
      { label: 'Configurações', href: '/specialist/settings', icon: Settings },
    ],
  },
  admin: {
    primary: [
      { label: 'Dashboard', href: '/admin', icon: LayoutDashboard },
      { label: 'Clientes', href: '/admin/clients', icon: Users },
      { label: 'Especialistas', href: '/admin/specialists', icon: Briefcase },
    ],
    secondary: [
      { label: 'Produtos', href: '/admin/products', icon: Package },
      { label: 'Calls', href: '/admin/calls', icon: Video },
      { label: 'Métricas', href: '/admin/metrics', icon: BarChart3 },
      { label: 'Configurações', href: '/admin/settings', icon: Settings },
    ],
  },
}

interface MobileNavProps {
  role: UserRole
}

export function MobileNav({ role }: MobileNavProps) {
  const location = useLocation()
  const navigation = navigationByRole[role]

  const NavItem = ({ item }: { item: NavItem }) => {
    const Icon = item.icon
    const isActive = location.pathname === item.href

    return (
      <Link
        to={item.href}
        className={cn(
          'group flex flex-1 flex-col items-center gap-1 py-3 text-xs font-medium transition-all duration-200',
          isActive
            ? 'text-primary'
            : 'text-muted-foreground hover:text-foreground'
        )}
      >
        <div className={cn(
          'transition-transform duration-200',
          isActive || 'group-hover:-translate-y-1'
        )}>
          <Icon className="h-5 w-5" />
        </div>
        <span className={cn(
          'truncate transition-all duration-200',
          isActive 
            ? 'opacity-100 max-h-4' 
            : 'opacity-0 max-h-0 group-hover:opacity-100 group-hover:max-h-4'
        )}>
          {item.label}
        </span>
      </Link>
    )
  }

  const hasSecondaryItems = navigation.secondary.length > 0
  const hasActiveSecondary = navigation.secondary.some(item => location.pathname === item.href)

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 border-t bg-card lg:hidden">
      <div className="flex items-center justify-around">
        {/* Itens principais */}
        {navigation.primary.map((item) => (
          <NavItem key={item.href} item={item} />
        ))}

        {/* Menu dropdown com itens secundários */}
        {hasSecondaryItems && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                className={cn(
                  'group flex flex-1 flex-col items-center gap-1 py-3 text-xs font-medium transition-all duration-200',
                  hasActiveSecondary
                    ? 'text-primary'
                    : 'text-muted-foreground hover:text-foreground'
                )}
              >
                <div className={cn(
                  'transition-transform duration-200',
                  hasActiveSecondary || 'group-hover:-translate-y-1'
                )}>
                  <MoreHorizontal className="h-5 w-5" />
                </div>
                <span className={cn(
                  'truncate transition-all duration-200',
                  hasActiveSecondary 
                    ? 'opacity-100 max-h-4' 
                    : 'opacity-0 max-h-0 group-hover:opacity-100 group-hover:max-h-4'
                )}>
                  Mais
                </span>
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent side="top" align="center" className="mb-2">
              {navigation.secondary.map((item) => {
                const Icon = item.icon
                const isActive = location.pathname === item.href

                return (
                  <DropdownMenuItem key={item.href} asChild>
                    <Link
                      to={item.href}
                      className={cn(
                        'flex items-center gap-2',
                        isActive && 'bg-accent'
                      )}
                    >
                      <Icon className="h-4 w-4" />
                      {item.label}
                    </Link>
                  </DropdownMenuItem>
                )
              })}
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>
    </nav>
  )
}
