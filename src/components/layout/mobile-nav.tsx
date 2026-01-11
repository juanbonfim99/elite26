import { Link, useLocation } from 'react-router-dom'
import {
  LayoutDashboard,
  Calendar,
  Users,
  Star,
  Settings,
  UserCircle,
  Building2,
  BarChart3,
  CalendarClock,
  PhoneCall,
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
    { label: 'Calls', href: '/specialist/calls', icon: Calendar },
    { label: 'Clientes', href: '/specialist/clients', icon: Users },
    { label: 'Avaliações', href: '/specialist/evaluations', icon: Star },
    { label: 'Meus Horários', href: '/specialist/availability', icon: CalendarClock },
    { label: 'Configurações', href: '/specialist/settings', icon: Settings },
  ],
  admin: [
    { label: 'Dashboard', href: '/admin', icon: LayoutDashboard },
    { label: 'Clientes', href: '/admin/clients', icon: Users },
    { label: 'Especialistas', href: '/admin/specialists', icon: Building2 },
    { label: 'Calls', href: '/admin/calls', icon: PhoneCall },
    { label: 'Métricas', href: '/admin/metrics', icon: BarChart3 },
    { label: 'Configurações', href: '/admin/settings', icon: Settings },
  ],
}

interface MobileNavProps {
  role: UserRole
}

export function MobileNav({ role }: MobileNavProps) {
  const location = useLocation()
  const navigation = navigationByRole[role]

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 border-t bg-card lg:hidden">
      <div className="flex items-center justify-around">
        {navigation.map((item) => {
          const Icon = item.icon
          const isActive = location.pathname === item.href

          return (
            <Link
              key={item.href}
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
        })}
      </div>
    </nav>
  )
}
