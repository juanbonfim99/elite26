import { Link, useLocation } from 'react-router-dom'
import {
  LayoutDashboard,
  Calendar,
  Users,
  Star,
  ClipboardList,
  Settings,
  UserCircle,
  Building2,
  BarChart3,
  CalendarClock,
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
    { label: 'Calls', href: '/client/calls', icon: Calendar },
    { label: 'Perfil', href: '/client/profile', icon: UserCircle },
  ],
  specialist: [
    { label: 'Dashboard', href: '/specialist', icon: LayoutDashboard },
    { label: 'Calls', href: '/specialist/calls', icon: Calendar },
    { label: 'Horários', href: '/specialist/availability', icon: CalendarClock },
    { label: 'Config', href: '/specialist/settings', icon: Settings },
  ],
  admin: [
    { label: 'Dashboard', href: '/admin', icon: LayoutDashboard },
    { label: 'Clientes', href: '/admin/clients', icon: Users },
    { label: 'Especialistas', href: '/admin/specialists', icon: Building2 },
    { label: 'Métricas', href: '/admin/metrics', icon: BarChart3 },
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
                'flex flex-1 flex-col items-center gap-1 py-3 text-xs font-medium transition-colors',
                isActive
                  ? 'text-primary'
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              <Icon className="h-5 w-5" />
              <span className="truncate">{item.label}</span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
